
import dotenv from "dotenv";
import mongoose from "mongoose";

import Shipment from "../src/modules/shipments/shipment.model";
import { ShipmentStatus } from "../src/modules/shipments/shipment.interface";

import Truck from "../src/modules/trucks/truck.model";
import TruckCapacityReservation from "../src/modules/trucks/truck-capacity-reservation.model";

import { Types } from "mongoose";

interface IExpectedReservation {
  shipmentId: Types.ObjectId;
  truckId: Types.ObjectId;
  truckNumber: string;
  reservedPallets: number;
}

interface IMigrationPlan {
  expectedReservations: Map<string, IExpectedReservation>;
  expectedTotalsByTruck: Map<string, number>;
  operations: Array<{
    updateOne: {
      filter: {
        shipmentId: Types.ObjectId;
        truckId: Types.ObjectId;
      };
      update: {
        $set: {
          truckNumber: string;
          reservedPallets: number;
        };
      };
      upsert: boolean;
    };
  }>;
  blockers: string[];
  warnings: string[];
  recordsToCreate: number;
  recordsToUpdate: number;
  recordsAlreadyCorrect: number;
}

const ACTIVE_SHIPMENT_STATUSES = new Set<string>([
  ShipmentStatus.BOOKED,
  ShipmentStatus.IN_TRANSIT,
  ShipmentStatus.DISRUPTED,
]);

const reservationKey = (
  shipmentId: string,
  truckId: string
): string => `${shipmentId}:${truckId}`;

const normalizeTruckNumber = (value: string): string =>
  value.trim().toUpperCase();

// Build the expected ledger from current shipment allocations.
// This function never modifies truck capacity.
async function buildMigrationPlan(): Promise<IMigrationPlan> {
  const blockers: string[] = [];
  const warnings: string[] = [];

  // 1. Read allocated shipments.
  const shipments = await Shipment.find({
    "allocations.0": { $exists: true },
  }).lean();

  // 2. Read every truck, including inactive trucks.
  const trucks = await Truck.find({})
    .select(
      "_id truckNumber totalCapacity availableCapacity reservedCapacity isActive"
    )
    .lean();

  // 3. Read existing reservation records.
  const existingReservations =
    await TruckCapacityReservation.find({}).lean();

  console.log("\n--- Database summary ---");
  console.log(`Allocated shipments: ${shipments.length}`);
  console.log(`Trucks: ${trucks.length}`);
  console.log(
    `Existing reservation records: ${existingReservations.length}`
  );

  const expectedReservations =
    new Map<string, IExpectedReservation>();

  const expectedTotalsByTruck =
    new Map<string, number>();

  // 4. Build expected reservation entries from shipments.
  for (const shipment of shipments) {
    const shipmentId = shipment._id.toString();
    const shipmentStatus = String(shipment.status);

    // Allocations on terminal or unknown statuses require review.
    if (!ACTIVE_SHIPMENT_STATUSES.has(shipmentStatus)) {
      blockers.push(
        `Shipment ${shipment.shipmentNumber} (${shipmentId}) has allocations but status is ${shipmentStatus}. Manual review is required.`
      );

      continue;
    }

    if (
      !Number.isSafeInteger(shipment.palletCount) ||
      shipment.palletCount <= 0
    ) {
      blockers.push(
        `Shipment ${shipment.shipmentNumber} has an invalid palletCount`
      );

      continue;
    }

    const shipmentReservations: IExpectedReservation[] = [];
    const shipmentTruckIds = new Set<string>();

    let shipmentPalletTotal = 0;
    let invalidShipment = false;

    for (const allocation of shipment.allocations) {
      const truckId = allocation.truckId.toString();

      const truckNumber = normalizeTruckNumber(
        allocation.truckNumber
      );

      if (
        !Number.isSafeInteger(allocation.palletCount) ||
        allocation.palletCount <= 0
      ) {
        blockers.push(
          `Invalid pallet count in shipment ${shipment.shipmentNumber}, truck ${allocation.truckNumber}`
        );

        invalidShipment = true;
        break;
      }

      if (shipmentTruckIds.has(truckId)) {
        blockers.push(
          `Duplicate truck allocation in shipment ${shipment.shipmentNumber}: ${truckNumber}`
        );

        invalidShipment = true;
        break;
      }

      shipmentTruckIds.add(truckId);

      shipmentPalletTotal += allocation.palletCount;

      if (!Number.isSafeInteger(shipmentPalletTotal)) {
        blockers.push(
          `Shipment ${shipment.shipmentNumber} exceeds the safe pallet count limit`
        );

        invalidShipment = true;
        break;
      }

      shipmentReservations.push({
        shipmentId: shipment._id,
        truckId: allocation.truckId,
        truckNumber,
        reservedPallets: allocation.palletCount,
      });
    }

    if (invalidShipment) {
      continue;
    }

    if (
      !Number.isSafeInteger(shipment.allocatedPallets) ||
      shipment.allocatedPallets <= 0 ||
      shipmentPalletTotal !== shipment.allocatedPallets
    ) {
      blockers.push(
        `Shipment ${shipment.shipmentNumber}: allocation total ${shipmentPalletTotal} does not match allocatedPallets ${shipment.allocatedPallets}`
      );

      continue;
    }

    if (shipment.allocatedPallets > shipment.palletCount) {
      blockers.push(
        `Shipment ${shipment.shipmentNumber}: allocated pallets exceed total shipment pallets`
      );

      continue;
    }

    // Check the expected aggregate totals before adding this shipment.
    const pendingTruckTotals = new Map<string, number>();

    for (const reservation of shipmentReservations) {
      const truckId = reservation.truckId.toString();

      const currentTotal =
        expectedTotalsByTruck.get(truckId) ?? 0;

      const shipmentTotal =
        pendingTruckTotals.get(truckId) ?? 0;

      const nextTotal =
        currentTotal +
        shipmentTotal +
        reservation.reservedPallets;

      if (!Number.isSafeInteger(nextTotal)) {
        blockers.push(
          `Expected reservation total exceeds safe integer limit for truck ${reservation.truckNumber}`
        );

        invalidShipment = true;
        break;
      }

      pendingTruckTotals.set(
        truckId,
        shipmentTotal + reservation.reservedPallets
      );
    }

    if (invalidShipment) {
      continue;
    }

    // Add completely validated shipment reservations.
    for (const reservation of shipmentReservations) {
      const truckId = reservation.truckId.toString();

      const key = reservationKey(
        shipmentId,
        truckId
      );

      expectedReservations.set(key, reservation);

      const currentTotal =
        expectedTotalsByTruck.get(truckId) ?? 0;

      expectedTotalsByTruck.set(
        truckId,
        currentTotal + reservation.reservedPallets
      );
    }
  }

  // 5. Build truck lookup.
  const truckMap = new Map(
    trucks.map((truck) => [
      truck._id.toString(),
      truck,
    ])
  );

  // 6. Validate every expected reservation's truck.
  for (const reservation of expectedReservations.values()) {
    const truckId = reservation.truckId.toString();

    const truck = truckMap.get(truckId);

    if (!truck) {
      blockers.push(
        `Truck not found: ${reservation.truckNumber} (${truckId})`
      );

      continue;
    }

    const actualTruckNumber = normalizeTruckNumber(
      truck.truckNumber
    );

    if (actualTruckNumber !== reservation.truckNumber) {
      blockers.push(
        `Truck number mismatch for ${truckId}: shipment has ${reservation.truckNumber}, truck document has ${actualTruckNumber}`
      );
    }

    // Active shipments cannot depend on inactive trucks.
    if (!truck.isActive) {
      blockers.push(
        `Active shipment ${reservation.shipmentId} references inactive truck ${reservation.truckNumber}`
      );
    }
  }

  // 7. Validate capacity invariants.
  for (const truck of trucks) {
    const truckId = truck._id.toString();

    const expectedReserved =
      expectedTotalsByTruck.get(truckId) ?? 0;

    const actualReserved = truck.reservedCapacity;
    const actualAvailable = truck.availableCapacity;

    if (
      !Number.isSafeInteger(truck.totalCapacity) ||
      !Number.isSafeInteger(actualReserved) ||
      !Number.isSafeInteger(actualAvailable) ||
      truck.totalCapacity < 0 ||
      actualReserved < 0 ||
      actualAvailable < 0
    ) {
      blockers.push(
        `Invalid capacity values for truck ${truck.truckNumber}`
      );

      continue;
    }

    // Shipment-owned reservation totals must match the aggregate reserved capacity.
    if (expectedReserved !== actualReserved) {
      blockers.push(
        `Truck ${truck.truckNumber}: shipment allocations total ${expectedReserved}, but truck reservedCapacity is ${actualReserved}`
      );
    }

    const capacitySum =
      actualAvailable + actualReserved;

    if (truck.isActive) {
      // Active trucks must satisfy the full capacity invariant.
      if (capacitySum !== truck.totalCapacity) {
        blockers.push(
          `Truck ${truck.truckNumber}: totalCapacity=${truck.totalCapacity}, availableCapacity=${actualAvailable}, reservedCapacity=${actualReserved}, calculatedTotal=${capacitySum}`
        );
      }
    } else {
      // Inactive trucks are never modified by this migration.
      // Their historical capacity discrepancies are reported as warnings
      // only when they have no outstanding reservation ownership.
      if (
        expectedReserved === 0 &&
        actualReserved === 0 &&
        capacitySum !== truck.totalCapacity
      ) {
        warnings.push(
          `Inactive truck ${truck.truckNumber}: totalCapacity=${truck.totalCapacity}, availableCapacity=${actualAvailable}, reservedCapacity=${actualReserved}. Historical capacity discrepancy requires separate review.`
        );
      }
    }
  }

  // 8. Detect duplicate existing reservation keys.
  const existingMap = new Map<
    string,
    (typeof existingReservations)[number]
  >();

  for (const existing of existingReservations) {
    const key = reservationKey(
      existing.shipmentId.toString(),
      existing.truckId.toString()
    );

    if (existingMap.has(key)) {
      blockers.push(
        `Duplicate reservation records found for shipment ${existing.shipmentId} and truck ${existing.truckNumber}`
      );

      continue;
    }

    existingMap.set(key, existing);
  }

  const expectedKeys = new Set(
    expectedReservations.keys()
  );

  // 9. Detect stale existing reservations.
  for (const existing of existingReservations) {
    const key = reservationKey(
      existing.shipmentId.toString(),
      existing.truckId.toString()
    );

    if (
      !expectedKeys.has(key) &&
      existing.reservedPallets > 0
    ) {
      blockers.push(
        `Stale reservation found: shipment ${existing.shipmentId}, truck ${existing.truckNumber}, reserved ${existing.reservedPallets}. Manual review is required.`
      );
    }
  }

  // 10. Prepare idempotent upsert operations.
  const operations: IMigrationPlan["operations"] = [];

  let recordsToCreate = 0;
  let recordsToUpdate = 0;
  let recordsAlreadyCorrect = 0;

  for (const [key, expected] of expectedReservations) {
    const existing = existingMap.get(key);

    if (!existing) {
      recordsToCreate++;
    } else if (
      existing.reservedPallets !== expected.reservedPallets ||
      normalizeTruckNumber(existing.truckNumber) !==
        expected.truckNumber
    ) {
      recordsToUpdate++;
    } else {
      recordsAlreadyCorrect++;
      continue;
    }

    operations.push({
      updateOne: {
        filter: {
          shipmentId: expected.shipmentId,
          truckId: expected.truckId,
        },
        update: {
          $set: {
            truckNumber: expected.truckNumber,
            reservedPallets: expected.reservedPallets,
          },
        },
        upsert: true,
      },
    });
  }

  return {
    expectedReservations,
    expectedTotalsByTruck,
    operations,
    blockers,
    warnings,
    recordsToCreate,
    recordsToUpdate,
    recordsAlreadyCorrect,
  };
}

function printReport(plan: IMigrationPlan): void {
  console.log("\n--- Backfill report ---");

  console.log(
    `Validated shipment reservations: ${plan.expectedReservations.size}`
  );

  console.log(
    `Records to create: ${plan.recordsToCreate}`
  );

  console.log(
    `Records to update: ${plan.recordsToUpdate}`
  );

  console.log(
    `Records already correct: ${plan.recordsAlreadyCorrect}`
  );

  console.log(
    `Warnings: ${plan.warnings.length}`
  );

  console.log(
    `Validation issues: ${plan.blockers.length}`
  );

  if (plan.warnings.length > 0) {
    console.log("\n--- Warnings (non-blocking) ---");

    plan.warnings.forEach((warning, index) => {
      console.log(`${index + 1}. ${warning}`);
    });
  }

  if (plan.blockers.length > 0) {
    console.log("\n--- Issues requiring review ---");

    plan.blockers.forEach((blocker, index) => {
      console.log(`${index + 1}. ${blocker}`);
    });
  }
}

// Verify the final ledger and truck capacity totals.
async function verifyFinalLedger(
  expectedReservations: Map<string, IExpectedReservation>,
  trucks: Awaited<ReturnType<typeof Truck.find>>
): Promise<void> {
  const finalReservations =
    await TruckCapacityReservation.find({}).lean();

  const finalReservationMap = new Map<
    string,
    (typeof finalReservations)[number]
  >();

  const finalLedgerTotals = new Map<string, number>();

  for (const reservation of finalReservations) {
    const key = reservationKey(
      reservation.shipmentId.toString(),
      reservation.truckId.toString()
    );

    if (finalReservationMap.has(key)) {
      throw new Error(
        `Duplicate final ledger entry for shipment ${reservation.shipmentId} and truck ${reservation.truckNumber}`
      );
    }

    finalReservationMap.set(key, reservation);

    if (
      !Number.isSafeInteger(reservation.reservedPallets) ||
      reservation.reservedPallets < 0
    ) {
      throw new Error(
        `Invalid final reservation quantity for truck ${reservation.truckNumber}`
      );
    }

    const truckId = reservation.truckId.toString();

    const currentTotal =
      finalLedgerTotals.get(truckId) ?? 0;

    const nextTotal =
      currentTotal + reservation.reservedPallets;

    if (!Number.isSafeInteger(nextTotal)) {
      throw new Error(
        `Final ledger total exceeds safe integer limit for truck ${reservation.truckNumber}`
      );
    }

    finalLedgerTotals.set(truckId, nextTotal);
  }

  // Every expected reservation must exist.
  for (const [key, expected] of expectedReservations) {
    const actual = finalReservationMap.get(key);

    if (
      !actual ||
      actual.reservedPallets !== expected.reservedPallets ||
      normalizeTruckNumber(actual.truckNumber) !==
        expected.truckNumber
    ) {
      throw new Error(
        `Final ledger verification failed for shipment ${expected.shipmentId} and truck ${expected.truckNumber}`
      );
    }
  }

  // No positive reservation may exist without an expected shipment allocation.
  for (const reservation of finalReservations) {
    const key = reservationKey(
      reservation.shipmentId.toString(),
      reservation.truckId.toString()
    );

    if (
      reservation.reservedPallets > 0 &&
      !expectedReservations.has(key)
    ) {
      throw new Error(
        `Unexpected final reservation for shipment ${reservation.shipmentId} and truck ${reservation.truckNumber}`
      );
    }
  }

  // Verify aggregate truck capacities.
  for (const truck of trucks) {
    const truckId = truck._id.toString();

    const ledgerTotal =
      finalLedgerTotals.get(truckId) ?? 0;

    if (ledgerTotal !== truck.reservedCapacity) {
      throw new Error(
        `Final ledger mismatch for ${truck.truckNumber}: ledger=${ledgerTotal}, reservedCapacity=${truck.reservedCapacity}`
      );
    }

    // Inactive historical capacity discrepancies are not repaired here.
    if (
      truck.isActive &&
      truck.availableCapacity + truck.reservedCapacity !==
        truck.totalCapacity
    ) {
      throw new Error(
        `Final active truck capacity invariant failed for ${truck.truckNumber}`
      );
    }
  }
}

async function main(): Promise<void> {
  dotenv.config();

  const mongoUri = process.env.MONGODB_URI;
  const applyMode = process.argv.includes("--apply");

  if (!mongoUri) {
    throw new Error(
      "MONGODB_URI is not defined. Check apps/api/.env"
    );
  }

  console.log("\n======================================");
  console.log("TRUCK RESERVATION LEDGER BACKFILL");
  console.log("======================================");

  console.log(
    `Mode: ${applyMode ? "APPLY" : "DRY RUN"}`
  );

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
    autoIndex: false,
  });

  console.log(
    `Connected to database: ${mongoose.connection.name}`
  );

  try {
    // 1. Build migration plan.
    const plan = await buildMigrationPlan();

    // 2. Print dry-run/apply preflight report.
    printReport(plan);

    // 3. Dry-run never writes to the database.
    if (!applyMode) {
      console.log("\nDRY RUN COMPLETE.");

      console.log(
        "No reservation records or truck capacities were changed."
      );

      if (plan.blockers.length > 0) {
        console.log(
          "Resolve all validation issues before applying the migration."
        );
      } else {
        console.log(
          "Validation passed. Review the report before applying the migration."
        );
      }

      return;
    }

    // 4. Never apply if any consistency issue exists.
    if (plan.blockers.length > 0) {
      throw new Error(
        "Migration blocked: resolve all validation issues before applying."
      );
    }

    // 5. Create the unique compound index.
    await TruckCapacityReservation.createIndexes();

    // 6. Apply ledger changes inside a transaction.
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        // Re-read current data in the transaction before applying.
        const freshPlan = await buildMigrationPlan();

        if (freshPlan.blockers.length > 0) {
          throw new Error(
            `Migration blocked inside transaction: ${freshPlan.blockers.join(" | ")}`
          );
        }

        // Apply only ledger changes.
        // Truck capacity is never modified by this migration.
        if (freshPlan.operations.length > 0) {
          await TruckCapacityReservation.bulkWrite(
            freshPlan.operations,
            {
              ordered: true,
              session,
            }
          );
        }

        // Verify ledger using the transaction session.
        const finalReservations =
          await TruckCapacityReservation.find({})
            .session(session)
            .lean();

        const finalTrucks = await Truck.find({})
          .select(
            "_id truckNumber totalCapacity availableCapacity reservedCapacity isActive"
          )
          .session(session)
          .lean();

        const finalReservationMap = new Map<
          string,
          (typeof finalReservations)[number]
        >();

        const finalLedgerTotals = new Map<string, number>();

        for (const reservation of finalReservations) {
          const key = reservationKey(
            reservation.shipmentId.toString(),
            reservation.truckId.toString()
          );

          if (finalReservationMap.has(key)) {
            throw new Error(
              `Duplicate reservation in final ledger: ${key}`
            );
          }

          finalReservationMap.set(key, reservation);

          if (
            !Number.isSafeInteger(reservation.reservedPallets) ||
            reservation.reservedPallets < 0
          ) {
            throw new Error(
              `Invalid final reservation quantity for ${reservation.truckNumber}`
            );
          }

          const truckId = reservation.truckId.toString();

          const currentTotal =
            finalLedgerTotals.get(truckId) ?? 0;

          const nextTotal =
            currentTotal + reservation.reservedPallets;

          if (!Number.isSafeInteger(nextTotal)) {
            throw new Error(
              `Final ledger total exceeds safe integer limit for ${reservation.truckNumber}`
            );
          }

          finalLedgerTotals.set(truckId, nextTotal);
        }

        // Verify every expected reservation.
        for (const [key, expected] of freshPlan.expectedReservations) {
          const actual = finalReservationMap.get(key);

          if (
            !actual ||
            actual.reservedPallets !== expected.reservedPallets ||
            normalizeTruckNumber(actual.truckNumber) !==
              expected.truckNumber
          ) {
            throw new Error(
              `Final ledger verification failed for shipment ${expected.shipmentId} and truck ${expected.truckNumber}`
            );
          }
        }

        // Verify there are no unexpected positive reservations.
        for (const reservation of finalReservations) {
          const key = reservationKey(
            reservation.shipmentId.toString(),
            reservation.truckId.toString()
          );

          if (
            reservation.reservedPallets > 0 &&
            !freshPlan.expectedReservations.has(key)
          ) {
            throw new Error(
              `Unexpected final reservation for shipment ${reservation.shipmentId} and truck ${reservation.truckNumber}`
            );
          }
        }

        // Verify each truck's aggregate capacity against the ledger.
        for (const truck of finalTrucks) {
          const truckId = truck._id.toString();

          const ledgerTotal =
            finalLedgerTotals.get(truckId) ?? 0;

          if (ledgerTotal !== truck.reservedCapacity) {
            throw new Error(
              `Final ledger mismatch for ${truck.truckNumber}: ledger=${ledgerTotal}, reservedCapacity=${truck.reservedCapacity}`
            );
          }

          // Only active trucks must satisfy this invariant here.
          if (
            truck.isActive &&
            truck.availableCapacity + truck.reservedCapacity !==
              truck.totalCapacity
          ) {
            throw new Error(
              `Final capacity invariant failed for active truck ${truck.truckNumber}`
            );
          }
        }
      });
    } finally {
      await session.endSession();
    }

    console.log("\n======================================");
    console.log("BACKFILL COMPLETED SUCCESSFULLY");
    console.log("======================================");

    console.log(
      `Records created/upserted: ${plan.operations.length}`
    );

    console.log("Truck availableCapacity: unchanged");
    console.log("Truck reservedCapacity: unchanged");

    console.log(
      "Ledger ownership and aggregate reserved capacity verified."
    );

  } finally {
    await mongoose.disconnect();

    console.log("\nMongoDB connection closed.");
  }
}

main().catch((error: unknown) => {
  console.error("\nBACKFILL FAILED:");

  if (error instanceof Error) {
    console.error(error.message);
  } else {
    console.error(error);
  }

  process.exitCode = 1;
});
