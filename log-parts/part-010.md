  if (
    this.requiredTemperatureRange.minCelsius >
    this.requiredTemperatureRange.maxCelsius
  ) {
    this.invalidate(
      "requiredTemperatureRange",
      "Invalid temperature range"
    );
  }

  const totalAllocated = this.allocations.reduce(
    (total, allocation) => total + allocation.palletCount,
    0
  );

  if (totalAllocated !== this.allocatedPallets) {
    this.invalidate(
      "allocations",
      "Allocation total must match allocated pallets"
    );
  }
});

// Indexes
shipmentSchema.index({ status: 1, priority: -1 });
shipmentSchema.index({ originHubId: 1, destinationHubId: 1 });

const Shipment: Model<IShipment> =
  mongoose.models.Shipment ||
  mongoose.model<IShipment>("Shipment", shipmentSchema);

export default Shipment;


import Shipment from "./shipment.model";
import {
  ShipmentPriority,
} from "./shipment.interface";

interface CreateShipmentInput {
  shipmentNumber: string;
  customerName: string;
  cargoType: string;
  palletCount: number;

  requiredTemperatureRange: {
    minCelsius: number;
    maxCelsius: number;
  };

  originHubId: string;
  destinationHubId: string;

  priority?: ShipmentPriority;
}

class ShipmentService {
  // Create Shipment
  async createShipment(payload: CreateShipmentInput) {
    const existingShipment = await Shipment.findOne({
      shipmentNumber: payload.shipmentNumber,
    });

    if (existingShipment) {
      throw new Error("Shipment number already exists");
    }

    const shipment = await Shipment.create({
      ...payload,
      allocatedPallets: 0,
      allocations: [],
    });

    return shipment;
  }

  // Get All Shipments
  async getAllShipments() {
    return Shipment.find().sort({ createdAt: -1 });
  }

  // Get Shipment By ID
  async getShipmentById(id: string) {
    const shipment = await Shipment.findById(id);

    if (!shipment) {
      throw new Error("Shipment not found");
    }

    return shipment;
  }
}

export default new ShipmentService();

<!-- Original message ID: 5105139a-eb09-456b-9dd4-83ada27b4f01 -->

### 79. ChatGPT response — 2026-12-19 16:52:12 BDT

এখন migration script তৈরি করছি। এটি প্রথমে **dry-run** করবে—কোনো ledger বা truck capacity পরিবর্তন না করে Shipment allocation, Truck-এর `reservedCapacity`, এবং আগের ledger records মিলিয়ে দেখবে। সব হিসাব consistent হলেই আলাদা `--apply` command দিয়ে backfill করা যাবে।

<!-- Original message ID: 176282d6-da34-442c-9fe0-b670e64adfed -->

### 80. ChatGPT response — 2026-12-19 16:52:25 BDT

তোমার `shipment.model.ts` এবং `shipment.service.ts` দেখে migration-এর নিয়ম নির্ধারণ করেছি।

একটি গুরুত্বপূর্ণ বিষয়: বর্তমান Shipment Service-এ Cancel বা Deliver করার আলাদা capacity-release logic নেই। তাই `DELIVERED`, `CANCELLED` অথবা অন্য কোনো non-active status-এর Shipment-এ allocation থাকলে migration থেমে যাবে এবং সেটি report করবে। এতে ভুল করে পুরোনো reservation তৈরি বা release হবে না।

## Step 1: Migration script তৈরি করো

**নতুন file:**

```text
apps/api/scripts/backfill-truck-reservations.ts
```

এই script-এর দুটি mode থাকবে:

- Default: Dry-run, শুধু যাচাই করবে।
- `--apply`: সব validation পাস করলে ledger records তৈরি বা update করবে।

কোনো mode-এই Truck-এর `availableCapacity` বা `reservedCapacity` পরিবর্তন করবে না।

### সম্পূর্ণ migration code

<CodeBlock language="typescript" editable>
import dotenv from "dotenv";
import mongoose from "mongoose";

import Shipment from "../src/modules/shipments/shipment.model";
import { ShipmentStatus } from "../src/modules/shipments/shipment.interface";

import Truck from "../src/modules/trucks/truck.model";
import TruckCapacityReservation from "../src/modules/trucks/truck-capacity-reservation.model";

interface IExpectedReservation {
  shipmentId: mongoose.Types.ObjectId;
  truckId: mongoose.Types.ObjectId;
  truckNumber: string;
  reservedPallets: number;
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

  // Disable automatic index creation during connection.
  // The unique reservation index is created only during a valid apply.
  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
    autoIndex: false,
  });

  console.log(
    `Connected to database: ${mongoose.connection.name}`
  );

  const blockers: string[] = [];

  try {
    // 1. Read all shipments that currently have allocations.
    const shipments = await Shipment.find({
      "allocations.0": { $exists: true },
    }).lean();

    // 2. Read all trucks and existing reservation records.
    const trucks = await Truck.find({})
      .select(
        "_id truckNumber totalCapacity availableCapacity reservedCapacity"
      )
      .lean();

    const existingReservations =
      await TruckCapacityReservation.find({}).lean();

    console.log("\n--- Database summary ---");
    console.log(`Allocated shipments: ${shipments.length}`);
    console.log(`Trucks: ${trucks.length}`);
    console.log(
      `Existing reservation records: ${existingReservations.length}`
    );

    // 3. Prepare expected reservation records from shipments.
    const expectedReservations =
      new Map<string, IExpectedReservation>();

    const expectedTotalsByTruck = new Map<string, number>();

    const shipmentIds = new Set<string>();

    for (const shipment of shipments) {
      const shipmentId = shipment._id.toString();
      const shipmentStatus = String(shipment.status);

      // Do not assume terminal or unexpected statuses still own capacity.
      if (!ACTIVE_SHIPMENT_STATUSES.has(shipmentStatus)) {
        blockers.push(
          `Shipment ${shipment.shipmentNumber} (${shipmentId}) has allocations but status is ${shipmentStatus}. Manual review is required.`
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

      if (
        shipment.allocatedPallets > shipment.palletCount
      ) {
        blockers.push(
          `Shipment ${shipment.shipmentNumber}: allocated pallets exceed total shipment pallets`
        );

        continue;
      }

      // Add only completely validated shipment allocations.
      for (const reservation of shipmentReservations) {
        const key = reservationKey(
          shipmentId,
          reservation.truckId.toString()
        );

        expectedReservations.set(key, reservation);

        const truckId = reservation.truckId.toString();

        const currentTotal =
          expectedTotalsByTruck.get(truckId) ?? 0;

        const nextTotal =
          currentTotal + reservation.reservedPallets;

        if (!Number.isSafeInteger(nextTotal)) {
          blockers.push(
            `Expected reservation total exceeds safe integer limit for truck ${reservation.truckNumber}`
          );
          continue;
        }

        expectedTotalsByTruck.set(truckId, nextTotal);
      }

      shipmentIds.add(shipmentId);
    }

    // 4. Build a truck lookup map.
    const truckMap = new Map(
      trucks.map((truck) => [
        truck._id.toString(),
        truck,
      ])
    );

    // 5. Verify each expected allocation references a real truck.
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

      if (
        actualTruckNumber !== reservation.truckNumber
      ) {
        blockers.push(
          `Truck number mismatch for ${truckId}: shipment has ${reservation.truckNumber}, truck document has ${actualTruckNumber}`
        );
      }
    }

    // 6. Compare expected shipment reservations with aggregate truck capacity.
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

      if (
        actualAvailable + actualReserved !==
        truck.totalCapacity
      ) {
        blockers.push(
          `Truck ${truck.truckNumber}: availableCapacity + reservedCapacity does not equal totalCapacity`
        );
      }

      if (expectedReserved !== actualReserved) {
        blockers.push(
          `Truck ${truck.truckNumber}: shipment allocations total ${expectedReserved}, but truck reservedCapacity is ${actualReserved}`
        );
      }
    }

    // 7. Check existing ledger records that no longer match allocations.
    const expectedKeys = new Set(
      expectedReservations.keys()
    );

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

    // 8. Prepare migration operations.
    const existingMap = new Map(
      existingReservations.map((reservation) => [
        reservationKey(
          reservation.shipmentId.toString(),
          reservation.truckId.toString()
        ),
        reservation,
      ])
    );

    const operations = [];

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

    // 9. Print validation report.
    console.log("\n--- Backfill report ---");

    console.log(
      `Validated shipment reservations: ${expectedReservations.size}`
    );

    console.log(`Records to create: ${recordsToCreate}`);
    console.log(`Records to update: ${recordsToUpdate}`);
    console.log(
      `Records already correct: ${recordsAlreadyCorrect}`
    );

    console.log(`Validation issues: ${blockers.length}`);

    if (blockers.length > 0) {
      console.log("\n--- Issues requiring review ---");

      blockers.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue}`);
      });
    }

    // 10. Dry-run never writes to the database.
    if (!applyMode) {
      console.log("\nDRY RUN COMPLETE.");
      console.log(
        "No reservation records or truck capacities were changed."
      );

      if (blockers.length > 0) {
        console.log(
          "Resolve the reported issues before running with --apply."
        );
      } else {
        console.log(
          "Validation passed. Migration can be reviewed for application."
        );
      }

      return;
    }

    // 11. Never apply if any consistency issue exists.
    if (blockers.length > 0) {
      throw new Error(
        "Migration blocked: resolve all validation issues before applying."
      );
    }

    // 12. Ensure the compound unique index exists before upserts.
    await TruckCapacityReservation.createIndexes();

    // 13. Apply all ledger changes inside one transaction.
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        if (operations.length > 0) {
          await TruckCapacityReservation.bulkWrite(
            operations,
            {
              ordered: true,
              session,
            }
          );
        }

        // 14. Verify migrated records.
        const finalReservations =
          await TruckCapacityReservation.find({})
            .session(session)
            .lean();

        const finalLedgerTotals = new Map<string, number>();

        const finalLedgerMap = new Map(
          finalReservations.map((reservation) => [
            reservationKey(
              reservation.shipmentId.toString(),
              reservation.truckId.toString()
            ),
            reservation,
          ])
        );

        // Every expected reservation must exist with the correct quantity.
        for (const [key, expected] of expectedReservations) {
          const actual = finalLedgerMap.get(key);

          if (
            !actual ||
            actual.reservedPallets !== expected.reservedPallets
          ) {
            throw new Error(
              `Ledger verification failed for shipment ${expected.shipmentId} and truck ${expected.truckNumber}`
            );
          }
        }

        // Recalculate ledger totals per truck.
        for (const reservation of finalReservations) {
          if (
            !Number.isSafeInteger(reservation.reservedPallets) ||
            reservation.reservedPallets < 0
          ) {
            throw new Error(
              `Invalid final ledger quantity for truck ${reservation.truckNumber}`
            );
          }

          const truckId = reservation.truckId.toString();

          const currentTotal =
            finalLedgerTotals.get(truckId) ?? 0;

          finalLedgerTotals.set(
            truckId,
            currentTotal + reservation.reservedPallets
          );
        }

        // Compare the final ledger with aggregate truck capacities.
        for (const truck of trucks) {
          const truckId = truck._id.toString();

          const ledgerTotal =
            finalLedgerTotals.get(truckId) ?? 0;

          if (ledgerTotal !== truck.reservedCapacity) {
            throw new Error(
              `Final ledger mismatch for ${truck.truckNumber}: ledger=${ledgerTotal}, reservedCapacity=${truck.reservedCapacity}`
            );
          }
        }

        // No ledger entry may reference an unknown truck.
        for (const reservation of finalReservations) {
          if (!truckMap.has(reservation.truckId.toString())) {
            throw new Error(
              `Final ledger references an unknown truck: ${reservation.truckNumber}`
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

    console.log(`Records created/upserted: ${operations.length}`);
    console.log(
      "Truck availableCapacity: unchanged"
    );
    console.log(
      "Truck reservedCapacity: unchanged"
    );
    console.log(
      "Final ledger and truck capacity totals: verified"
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
</CodeBlock>

### Step 2: একটি ছোট cleanup

Script-এ নিচের দুটি line আছে:

```ts
const shipmentIds = new Set<string>();
```

এবং:

```ts
shipmentIds.add(shipmentId);
```

দুটিই remove করবে। এগুলো ব্যবহার করা হচ্ছে না।

### Step 3: Dry-run চালাও

VS Code Terminal-এ প্রথমে:

```bash
cd apps/api
```

তারপর:

```bash
npx tsx scripts/backfill-truck-reservations.ts
```

<badge color="success">Read-only mode</badge> এই command কোনো ledger record বা truck capacity পরিবর্তন করবে না।

Migration-এর `.env` file `apps/api/.env`-এ থাকতে হবে, যেখানে `MONGODB_URI` আছে।

### Step 4: Report পাঠাও

Output-এ বিশেষ করে এই বিষয়গুলো দেখব:

- Validated shipment reservations
- Records to create
- Records to update
- Validation issues
- Truck capacity mismatches
- Stale reservation records

**এখন `--apply` ব্যবহার করবে না।** Dry-run report দেখে সব consistency validation পাস করেছে কি না নিশ্চিত হওয়ার পরই migration চালাব।

<!-- Original message ID: a18824ea-8e35-46b5-80a9-84f749ca52b1 -->

### 81. User prompt / input — 2026-12-19 17:00:12 BDT

npx tsx scripts/backfill-truck-reservations.ts
◇ injected env (3) from .env

======================================
TRUCK RESERVATION LEDGER BACKFILL
======================================
Mode: DRY RUN
Connected to database: cold_chain

--- Database summary ---
Allocated shipments: 7
Trucks: 6
Existing reservation records: 0

--- Backfill report ---
Validated shipment reservations: 8
Records to create: 8
Records to update: 0
Records already correct: 0
Validation issues: 1

--- Issues requiring review ---
1. Truck TRK-001: availableCapacity + reservedCapacity does not equal totalCapacity

DRY RUN COMPLETE.
No reservation records or truck capacities were changed.
Resolve the reported issues before running with --apply.

MongoDB connection closed.

<!-- Original message ID: 6a73a1e0-1409-49f1-92ef-9facb8ca2e5b -->

### 82. ChatGPT response — 2026-12-19 17:00:17 BDT

ভালো! Dry-run সফলভাবে কাজ করেছে। তবে **Migration এখনো Apply করা যাবে না।** একটি capacity consistency সমস্যা পাওয়া গেছে।

<badge color="warning">1 issue requires review</badge>

## Dry-run report

| বিষয় | ফলাফল |
|---|---:|
| Allocated shipments | 7 |
| Trucks | 6 |
| Expected reservation records | 8 |
| Records to create | 8 |
| Existing records | 0 |
| Validation issues | 1 |

সবচেয়ে গুরুত্বপূর্ণ বিষয় হলো:

```text
Truck TRK-001:
availableCapacity + reservedCapacity
does not equal totalCapacity
```

অর্থাৎ `TRK-001`-এর capacity হিসাব মিলছে না।

সঠিক নিয়ম:

\[
\text{Total Capacity}
=
\text{Available Capacity}
+
\text{Reserved Capacity}
\]

## Step 1: TRK-001-এর বর্তমান data দেখো

Postman-এ পাঠাও:

**GET**

```http
/api/trucks
```

Response থেকে শুধু `TRK-001`-এর সম্পূর্ণ object এখানে পাঠাও।

বিশেষ করে এই তিনটি field প্রয়োজন:

```json
{
  "truckNumber": "TRK-001",
  "totalCapacity": 0,
  "availableCapacity": 0,
  "reservedCapacity": 0
}
```

সংখ্যাগুলো উদাহরণ, তোমার আসল data পাঠাবে।

**এখন কোনো capacity manually পরিবর্তন করবে না এবং `--apply` চালাবে না।**

প্রথমে বুঝব discrepancy কেন হয়েছে। তারপর Shipment allocation-এর সঙ্গে মিলিয়ে নিরাপদে ঠিক করব, যাতে অন্য shipment-এর capacity নষ্ট না হয়।

<!-- Original message ID: f7a610b9-0608-4dba-8c67-08014a419fa3 -->

### 83. User prompt / input — 2026-12-19 17:01:41 BDT

{
    "success": true,
    "message": "Trucks retrieved successfully",
    "data": [
        {
            "_id": "6b255c64dc70937acb8aae45",
            "truckNumber": "TRK-RESCUE-001",
            "totalCapacity": 20,
            "availableCapacity": 5,
            "reservedCapacity": 15,
            "temperatureRange": {
                "minCelsius": -30,
                "maxCelsius": -10
            },
            "currentTemperature": -20,
            "status": "AVAILABLE",
            "currentLocation": {
                "hubId": "DHAKA"
            },
            "routeHubIds": [
                "DHAKA",
                "CHITTAGONG"
            ],
            "isActive": true,
            "createdAt": "2026-12-18T16:16:36.100Z",
            "updatedAt": "2026-12-19T06:08:21.152Z",
            "__v": 0
        },
        {
            "_id": "6b2534d536f7057035794fd2",
            "truckNumber": "TRK-AUDIT-001",
            "totalCapacity": 20,
            "availableCapacity": 20,
            "reservedCapacity": 0,
            "temperatureRange": {
                "minCelsius": -30,
                "maxCelsius": -15
            },
            "currentTemperature": -20,
            "status": "AVAILABLE",
            "currentLocation": {
                "hubId": "DHAKA"
            },
            "routeHubIds": [
                "DHAKA",
                "CHITTAGONG"
            ],
            "isActive": true,
            "createdAt": "2026-12-18T13:27:49.326Z",
            "updatedAt": "2026-12-19T06:08:21.192Z",
            "__v": 0
        },
        {
            "_id": "6b24d892cc12360f3d23e869",
            "truckNumber": "TRK-004",
            "totalCapacity": 20,
            "availableCapacity": 0,
            "reservedCapacity": 20,
            "temperatureRange": {
                "minCelsius": -30,
                "maxCelsius": -15
            },
            "currentTemperature": -20,
            "status": "AVAILABLE",
            "currentLocation": {
                "hubId": "DHAKA-HUB"
            },
            "routeHubIds": [
                "DHAKA-HUB",
                "CHITTAGONG-HUB"
            ],
            "isActive": true,
            "createdAt": "2026-12-18T06:54:10.094Z",
            "updatedAt": "2026-12-18T08:51:40.822Z",
            "__v": 0
        },
        {
            "_id": "6b24d547cc12360f3d23e868",
            "truckNumber": "TRK-003",
            "totalCapacity": 30,
            "availableCapacity": 0,
            "reservedCapacity": 30,
            "temperatureRange": {
                "minCelsius": -30,
                "maxCelsius": -15
            },
            "currentTemperature": -20,
            "status": "AVAILABLE",
            "currentLocation": {
                "hubId": "DHAKA-HUB",
                "latitude": 23.8103,
                "longitude": 90.4125
            },
            "routeHubIds": [
                "DHAKA-HUB",
                "CHITTAGONG-HUB"
            ],
            "isActive": true,
            "createdAt": "2026-12-18T06:40:07.458Z",
            "updatedAt": "2026-12-18T06:50:08.660Z",
            "__v": 0
        },
        {
            "_id": "6b23de25de7683cb40fbf7bf",
            "truckNumber": "TRK-002",
            "totalCapacity": 100,
            "availableCapacity": 0,
            "reservedCapacity": 100,
            "temperatureRange": {
                "minCelsius": -25,
                "maxCelsius": -15
            },
            "currentTemperature": -20,
            "status": "AVAILABLE",
            "currentLocation": {
                "hubId": "DHAKA-HUB",
                "latitude": 23.8103,
                "longitude": 90.4125
            },
            "routeHubIds": [
                "DHAKA-HUB",
                "CHITTAGONG-HUB"
            ],
            "isActive": true,
            "createdAt": "2026-12-17T13:05:41.389Z",
            "updatedAt": "2026-12-18T06:50:08.725Z",
            "__v": 0
        }
    ],
    "pagination": {
        "total": 5,
        "page": 1,
        "limit": 10,
        "totalPages": 1
    }
}

<!-- Original message ID: dfe101f3-f09d-45df-aab9-e7e84e7b1635 -->

### 84. ChatGPT response — 2026-12-19 17:01:51 BDT

তোমার response দেখে একটি গুরুত্বপূর্ণ discrepancy পাওয়া গেছে। এখনই কোনো capacity পরিবর্তন করা যাবে না।

### সমস্যা কোথায়?

Migration script পেয়েছে:

```text
Trucks: 6
Truck TRK-001: capacity mismatch
```

কিন্তু তোমার `GET /api/trucks` response-এ:

- মোট truck দেখাচ্ছে ৫টি।
- `TRK-001` নামে কোনো truck নেই।
- সব দৃশ্যমান truck-এর capacity হিসাব ঠিক আছে।

অর্থাৎ API এবং Migration Script-এর query result আলাদা হতে পারে, অথবা API-এর pagination/filtering-এর কারণে একটি truck দেখা যাচ্ছে না।

### Step 1: দুটি ফাইল পাঠাও

প্রথমে এই দুটি ফাইলের সম্পূর্ণ code পাঠাও:

**1.** `apps/api/src/server.ts`

**2.** `apps/api/src/modules/trucks/truck.service.ts`

এগুলো দেখে বুঝব API ও migration একই database configuration ব্যবহার করছে কি না এবং Truck GET endpoint কোনো filtering করছে কি না।

<badge color="warning">Migration paused</badge>

এখন `--apply` চালাবে না এবং MongoDB-তে manually capacity পরিবর্তন করবে না।

আমরা আগে প্রকৃত `TRK-001` record এবং discrepancy-এর কারণ খুঁজে বের করব।

<!-- Original message ID: ae819138-98ae-4818-8531-ab1d3aea97a2 -->

### 85. User prompt / input — 2026-12-19 17:06:56 BDT

import { Types } from "mongoose";

import Truck from "./truck.model";
import { CreateTruckInput, UpdateTruckInput } from "./truck.validation";
import AppError from "../../utils/AppError";
 

// Create Truck
const createTruck = async (payload: CreateTruckInput) => {
  const existingTruck = await Truck.findOne({
    truckNumber: payload.truckNumber,
  });

  if (existingTruck) {
    throw new AppError("Truck number already exists", 409);
  }

  try {
    const truck = await Truck.create(payload);
    return truck;
  } catch (error) {
    // Handles duplicate-key race conditions
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError("Truck number already exists", 409);
    }

    throw error;
  }
};

// Get All Trucks
const getAllTrucks = async (query: {
  page?: number;
  limit?: number;
  status?: string;
  hubId?: string;
}) => {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, Math.max(1, query.limit || 10));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    isActive: true,
  };

  if (query.status) filter.status = query.status;
  if (query.hubId) filter["currentLocation.hubId"] = query.hubId;

  const [trucks, total] = await Promise.all([
    Truck.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Truck.countDocuments(filter),
  ]);

  return {
    trucks,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get Truck By ID
const getTruckById = async (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid truck ID", 400);
  }

  const truck = await Truck.findOne({
    _id: id,
    isActive: true,
  });

  if (!truck) {
    throw new AppError("Truck not found", 404);
  }

  return truck;
};

// Update Truck
const updateTruck = async (
  id: string,
  payload: UpdateTruckInput
) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid truck ID", 400);
  }

  const truck = await Truck.findOne({
    _id: id,
    isActive: true,
  });

  if (!truck) {
    throw new AppError("Truck not found", 404);
  }

  const totalCapacity =
    payload.totalCapacity ?? truck.totalCapacity;

  const availableCapacity =
    payload.availableCapacity ?? truck.availableCapacity;

  const reservedCapacity =
    payload.reservedCapacity ?? truck.reservedCapacity;

  if (availableCapacity + reservedCapacity > totalCapacity) {
    throw new AppError(
      "Available and reserved capacity cannot exceed total capacity",
      400
    );
  }

  if (
    payload.truckNumber &&
    payload.truckNumber !== truck.truckNumber
  ) {
    const duplicate = await Truck.findOne({
      truckNumber: payload.truckNumber,
      _id: { $ne: id },
    });

    if (duplicate) {
      throw new AppError("Truck number already exists", 409);
    }
  }

  truck.set(payload);
  await truck.save();

  return truck;
};

// Soft Delete Truck
const deleteTruck = async (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid truck ID", 400);
  }

  const truck = await Truck.findOne({
    _id: id,
    isActive: true,
  });

  if (!truck) {
    throw new AppError("Truck not found", 404);
  }

  if (truck.reservedCapacity > 0) {
    throw new AppError(
      "Cannot delete a truck with reserved cargo capacity",
      409
    );
  }

  truck.isActive = false;
  await truck.save();

  return {
    message: "Truck deleted successfully",
  };
};

const TruckService = {
  createTruck,
  getAllTrucks,
  getTruckById,
  updateTruck,
  deleteTruck,
};

export default TruckService;


import dotenv from "dotenv";
import app from "./app";
import connectDatabase from "./config/database";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  try {
    // Connect database before starting server
    await connectDatabase();

    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌐 Health: http://localhost:${PORT}/api/health`);
    });

    // Graceful shutdown
    const shutdown = async (signal: string): Promise<void> => {
      console.log(`${signal} received. Shutting down...`);

      server.close(async () => {
        await import("mongoose").then(({ default: mongoose }) =>
          mongoose.connection.close()
        );

        console.log("✅ Server and database disconnected");
        process.exit(0);
      });
    };

    process.on("SIGTERM", () => void shutdown("SIGTERM"));
    process.on("SIGINT", () => void shutdown("SIGINT"));

  } catch (error) {
    console.error("❌ Application startup failed:", error);
    process.exit(1);
  }
};

void startServer();

<!-- Original message ID: 53e4b36a-b075-4cb1-afcd-86681c26dd94 -->

### 86. ChatGPT response — 2026-12-19 17:07:03 BDT

এবার সমস্যার কারণ সম্পর্কে একটি গুরুত্বপূর্ণ সূত্র পাওয়া গেছে। তোমার `server.ts` এবং `truck.service.ts`-এ MongoDB connection configuration-এর কোনো অমিল চোখে পড়ছে না।

### কেন API-তে ৫টি Truck, কিন্তু Migration-এ ৬টি?

তোমার `truck.service.ts`-এ এই filter আছে:

```ts
const filter: Record<string, unknown> = {
  isActive: true,
};
```

অন্যদিকে migration script-এ:

```ts
const trucks = await Truck.find({})
```

এখানে সব Truck নেওয়া হচ্ছে, inactive Truck-ও।

তাই সবচেয়ে সম্ভাব্য ব্যাখ্যা হলো, database-এর ষষ্ঠ Truck `isActive: false` এবং সেটিই `TRK-001`। তবে সেটির capacity mismatch-এর প্রকৃত কারণ এখনো নিশ্চিত করতে হবে।

## Step 1: Migration script-এ diagnostic তথ্য যোগ করো

`apps/api/scripts/backfill-truck-reservations.ts` খুলে Truck query খুঁজে বের করো।

আগের code:

```ts
const trucks = await Truck.find({})
  .select(
    "_id truckNumber totalCapacity availableCapacity reservedCapacity"
  )
  .lean();
```

এটি পরিবর্তন করো:

```ts
const trucks = await Truck.find({})
  .select(
    "_id truckNumber totalCapacity availableCapacity reservedCapacity isActive"
  )
  .lean();
```

এবার capacity validation অংশে এই condition খুঁজে বের করো:

```ts
if (
  actualAvailable + actualReserved !==
  truck.totalCapacity
) {
  blockers.push(
    `Truck ${truck.truckNumber}: availableCapacity + reservedCapacity does not equal totalCapacity`
  );
}
```

এটি পরিবর্তন করে লেখো:

```ts
const capacitySum =
  actualAvailable + actualReserved;

if (capacitySum !== truck.totalCapacity) {
  blockers.push(
    `Truck ${truck.truckNumber}: ` +
    `totalCapacity=${truck.totalCapacity}, ` +
    `availableCapacity=${actualAvailable}, ` +
    `reservedCapacity=${actualReserved}, ` +
    `calculatedTotal=${capacitySum}, ` +
    `isActive=${truck.isActive}`
  );
}
```

## Step 2: আবার Dry-run চালাও

```bash
npx tsx scripts/backfill-truck-reservations.ts
```

**এখনো `--apply` চালাবে না।**

<badge color="warning">Migration paused</badge>

নতুন output-এ `TRK-001`-এর আসল capacity এবং `isActive` status দেখা যাবে। সেটি পাঠাও। এরপর বুঝব সমস্যাটি inactive Truck, পুরোনো capacity update, নাকি অন্য কোনো allocation inconsistency থেকে এসেছে।

<!-- Original message ID: 85a751a9-ef03-4aab-9a83-96eab81ee867 -->

### 87. User prompt / input — 2026-12-19 17:14:18 BDT

npx tsx scripts/backfill-truck-reservations.ts
◇ injected env (3) from .env

======================================
TRUCK RESERVATION LEDGER BACKFILL
======================================
Mode: DRY RUN
Connected to database: cold_chain

--- Database summary ---
Allocated shipments: 7
Trucks: 6
Existing reservation records: 0

--- Backfill report ---
Validated shipment reservations: 8
Records to create: 8
Records to update: 0
Records already correct: 0
Validation issues: 1

--- Issues requiring review ---
1. Truck TRK-001: totalCapacity=100, availableCapacity=80, reservedCapacity=0, calculatedTotal=80, isActive=false

DRY RUN COMPLETE.
No reservation records or truck capacities were changed.
Resolve the reported issues before running with --apply.

MongoDB connection closed.

<!-- Original message ID: 5aece217-2cd9-4a68-b6d6-7d6a84257757 -->

### 88. ChatGPT response — 2026-12-19 17:14:27 BDT

এবার সমস্যার কারণ পরিষ্কার হয়েছে। তোমার database-এ `TRK-001` একটি **inactive (soft-deleted) truck**।

<badge color="warning">Inactive truck — TRK-001</badge>

| Field | Value |
|---|---:|
| Total capacity | 100 |
| Available capacity | 80 |
| Reserved capacity | 0 |
| Calculated total | 80 |
| Missing capacity | 20 |
| Active status | `false` |

### কেন এই error হচ্ছে?

তোমার Truck GET API শুধু `isActive: true` truck দেখায়। তাই `TRK-001` API response-এ ছিল না, কিন্তু migration script সব truck পড়েছে।

এই inactive truck-এর ২০ pallets capacity discrepancy আছে। কেন হয়েছে, শুধু এই output থেকে নিশ্চিত হওয়া যাচ্ছে না।

**আমার সিদ্ধান্ত:** inactive truck-এর capacity আমরা এখন পরিবর্তন করব না। তবে সেটিকে active shipment-এর reservation থেকে বাদও দেওয়া যাবে না—কোনো active shipment যদি inactive truck ব্যবহার করে থাকে, migration আটকে দিতে হবে।

## Step 1: Migration validation update করো

ফাইল:

`apps/api/scripts/backfill-truck-reservations.ts`

প্রথমে `blockers` declaration-এর নিচে যোগ করো:

```ts
const warnings: string[] = [];
```

### Step 2: Inactive truck-এর allocation validation যোগ করো

Truck lookup validation-এর মধ্যে এই অংশটি খুঁজে বের করো:

```ts
const actualTruckNumber = normalizeTruckNumber(
  truck.truckNumber
);
```

এর ঠিক পরে যোগ করো:

```ts
if (!truck.isActive) {
  blockers.push(
    `Active shipment ${reservation.shipmentId} references inactive truck ${reservation.truckNumber}`
  );
}
```

### Step 3: Capacity validation block replace করো

পুরোনো `// 6. Compare expected shipment reservations with aggregate truck capacity.` অংশের ভিতরের loop সম্পূর্ণ replace করো:

```ts
// 6. Compare expected shipment reservations with truck capacity.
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

  // Every truck must match its shipment-owned reservations.
  if (expectedReserved !== actualReserved) {
    blockers.push(
      `Truck ${truck.truckNumber}: shipment allocations total ${expectedReserved}, but truck reservedCapacity is ${actualReserved}`
    );
  }

  // Enforce full capacity invariant for active trucks.
  if (truck.isActive) {
    if (
      actualAvailable + actualReserved !==
      truck.totalCapacity
    ) {
      blockers.push(
        `Truck ${truck.truckNumber}: availableCapacity + reservedCapacity does not equal totalCapacity`
      );
    }
  } else {
    // Do not modify inactive truck capacity during this migration.
    if (expectedReserved === 0 && actualReserved === 0) {
      warnings.push(
        `Inactive truck ${truck.truckNumber} has a historical capacity discrepancy. Manual review recommended.`
      );
    }
  }
}
```

### Step 4: Report-এ warnings দেখাও

`// 9. Print validation report.` অংশে, blockers দেখানোর আগেই যোগ করো:

```ts
if (warnings.length > 0) {
  console.log("\n--- Warnings (non-blocking) ---");

  warnings.forEach((warning, index) => {
    console.log(`${index + 1}. ${warning}`);
  });
}
```

## Step 5: আবার Dry-run চালাও

```bash
npx tsx scripts/backfill-truck-reservations.ts
```

<badge color="success">Safe dry-run</badge> এখনো কোনো database modification হবে না।

**Expected:** যদি অন্য কোনো inconsistency না থাকে, তাহলে `TRK-001` warning হিসেবে দেখাবে এবং validation issue হিসেবে গণনা হবে না।

তবে এখনই `--apply` চালাবে না। নতুন report পাঠাও। সব active truck এবং shipment reservation consistent কি না দেখে তারপর migration অনুমোদন করব।

<!-- Original message ID: 4315e76b-8293-4f97-bc42-3fb57c43c40a -->

### 89. User prompt / input — 2026-12-19 17:15:49 BDT

import dotenv from "dotenv";
import mongoose from "mongoose";

import Shipment from "../src/modules/shipments/shipment.model";
import { ShipmentStatus } from "../src/modules/shipments/shipment.interface";

import Truck from "../src/modules/trucks/truck.model";
import TruckCapacityReservation from "../src/modules/trucks/truck-capacity-reservation.model";

interface IExpectedReservation {
  shipmentId: mongoose.Types.ObjectId;
  truckId: mongoose.Types.ObjectId;
  truckNumber: string;
  reservedPallets: number;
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

  // Disable automatic index creation during connection.
  // The unique reservation index is created only during a valid apply.
  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
    autoIndex: false,
  });

  console.log(
    `Connected to database: ${mongoose.connection.name}`
  );

  const blockers: string[] = [];

  try {
    // 1. Read all shipments that currently have allocations.
    const shipments = await Shipment.find({
      "allocations.0": { $exists: true },
    }).lean();

    // 2. Read all trucks and existing reservation records.
   const trucks = await Truck.find({})
  .select(
    "_id truckNumber totalCapacity availableCapacity reservedCapacity isActive"
  )
  .lean();

    const existingReservations =
      await TruckCapacityReservation.find({}).lean();

    console.log("\n--- Database summary ---");
    console.log(`Allocated shipments: ${shipments.length}`);
    console.log(`Trucks: ${trucks.length}`);
    console.log(
      `Existing reservation records: ${existingReservations.length}`
    );

    // 3. Prepare expected reservation records from shipments.
    const expectedReservations =
      new Map<string, IExpectedReservation>();

    const expectedTotalsByTruck = new Map<string, number>();

    

    for (const shipment of shipments) {
      const shipmentId = shipment._id.toString();
      const shipmentStatus = String(shipment.status);

      // Do not assume terminal or unexpected statuses still own capacity.
      if (!ACTIVE_SHIPMENT_STATUSES.has(shipmentStatus)) {
        blockers.push(
          `Shipment ${shipment.shipmentNumber} (${shipmentId}) has allocations but status is ${shipmentStatus}. Manual review is required.`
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

      if (
        shipment.allocatedPallets > shipment.palletCount
      ) {
        blockers.push(
          `Shipment ${shipment.shipmentNumber}: allocated pallets exceed total shipment pallets`
        );

        continue;
      }

      // Add only completely validated shipment allocations.
      for (const reservation of shipmentReservations) {
        const key = reservationKey(
          shipmentId,
          reservation.truckId.toString()
        );

        expectedReservations.set(key, reservation);

        const truckId = reservation.truckId.toString();

        const currentTotal =
          expectedTotalsByTruck.get(truckId) ?? 0;

        const nextTotal =
          currentTotal + reservation.reservedPallets;

        if (!Number.isSafeInteger(nextTotal)) {
          blockers.push(
            `Expected reservation total exceeds safe integer limit for truck ${reservation.truckNumber}`
          );
          continue;
        }

        expectedTotalsByTruck.set(truckId, nextTotal);
      }

       
    }

    // 4. Build a truck lookup map.
    const truckMap = new Map(
      trucks.map((truck) => [
        truck._id.toString(),
        truck,
      ])
    );

    // 5. Verify each expected allocation references a real truck.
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

      if (
        actualTruckNumber !== reservation.truckNumber
      ) {
        blockers.push(
          `Truck number mismatch for ${truckId}: shipment has ${reservation.truckNumber}, truck document has ${actualTruckNumber}`
        );
      }
    }

    // 6. Compare expected shipment reservations with aggregate truck capacity.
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

      const capacitySum =
  actualAvailable + actualReserved;

  if (capacitySum !== truck.totalCapacity) {
    blockers.push(
      `Truck ${truck.truckNumber}: ` +
      `totalCapacity=${truck.totalCapacity}, ` +
      `availableCapacity=${actualAvailable}, ` +
      `reservedCapacity=${actualReserved}, ` +
      `calculatedTotal=${capacitySum}, ` +
      `isActive=${truck.isActive}`
    );
  }

      if (expectedReserved !== actualReserved) {
        blockers.push(
          `Truck ${truck.truckNumber}: shipment allocations total ${expectedReserved}, but truck reservedCapacity is ${actualReserved}`
        );
      }
    }

    // 7. Check existing ledger records that no longer match allocations.
    const expectedKeys = new Set(
      expectedReservations.keys()
    );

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

    // 8. Prepare migration operations.
    const existingMap = new Map(
      existingReservations.map((reservation) => [
        reservationKey(
          reservation.shipmentId.toString(),
          reservation.truckId.toString()
        ),
        reservation,
      ])
    );

    const operations = [];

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

    // 9. Print validation report.
    console.log("\n--- Backfill report ---");

    console.log(
      `Validated shipment reservations: ${expectedReservations.size}`
    );

    console.log(`Records to create: ${recordsToCreate}`);
    console.log(`Records to update: ${recordsToUpdate}`);
    console.log(
      `Records already correct: ${recordsAlreadyCorrect}`
    );

    console.log(`Validation issues: ${blockers.length}`);

    if (blockers.length > 0) {
      console.log("\n--- Issues requiring review ---");

      blockers.forEach((issue, index) => {
        console.log(`${index + 1}. ${issue}`);
      });
    }

    // 10. Dry-run never writes to the database.
    if (!applyMode) {
      console.log("\nDRY RUN COMPLETE.");
      console.log(
        "No reservation records or truck capacities were changed."
      );

      if (blockers.length > 0) {
        console.log(
          "Resolve the reported issues before running with --apply."
        );
      } else {
        console.log(
          "Validation passed. Migration can be reviewed for application."
        );
      }

      return;
    }

    // 11. Never apply if any consistency issue exists.
    if (blockers.length > 0) {
      throw new Error(
        "Migration blocked: resolve all validation issues before applying."
      );
    }

    // 12. Ensure the compound unique index exists before upserts.
    await TruckCapacityReservation.createIndexes();

    // 13. Apply all ledger changes inside one transaction.
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        if (operations.length > 0) {
          await TruckCapacityReservation.bulkWrite(
            operations,
            {
              ordered: true,
              session,
            }
          );
        }

        // 14. Verify migrated records.
        const finalReservations =
          await TruckCapacityReservation.find({})
            .session(session)
            .lean();

        const finalLedgerTotals = new Map<string, number>();

        const finalLedgerMap = new Map(
          finalReservations.map((reservation) => [
            reservationKey(
              reservation.shipmentId.toString(),
              reservation.truckId.toString()
            ),
            reservation,
          ])
        );

        // Every expected reservation must exist with the correct quantity.
        for (const [key, expected] of expectedReservations) {
          const actual = finalLedgerMap.get(key);

          if (
            !actual ||
            actual.reservedPallets !== expected.reservedPallets
          ) {
            throw new Error(
              `Ledger verification failed for shipment ${expected.shipmentId} and truck ${expected.truckNumber}`
            );
          }
        }

        // Recalculate ledger totals per truck.
        for (const reservation of finalReservations) {
          if (
            !Number.isSafeInteger(reservation.reservedPallets) ||
            reservation.reservedPallets < 0
          ) {
            throw new Error(
              `Invalid final ledger quantity for truck ${reservation.truckNumber}`
            );
          }

          const truckId = reservation.truckId.toString();

          const currentTotal =
            finalLedgerTotals.get(truckId) ?? 0;

          finalLedgerTotals.set(
            truckId,
            currentTotal + reservation.reservedPallets
          );
        }

        // Compare the final ledger with aggregate truck capacities.
        for (const truck of trucks) {
          const truckId = truck._id.toString();

          const ledgerTotal =
            finalLedgerTotals.get(truckId) ?? 0;

          if (ledgerTotal !== truck.reservedCapacity) {
            throw new Error(
              `Final ledger mismatch for ${truck.truckNumber}: ledger=${ledgerTotal}, reservedCapacity=${truck.reservedCapacity}`
            );
          }
        }

        // No ledger entry may reference an unknown truck.
        for (const reservation of finalReservations) {
          if (!truckMap.has(reservation.truckId.toString())) {
            throw new Error(
              `Final ledger references an unknown truck: ${reservation.truckNumber}`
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

    console.log(`Records created/upserted: ${operations.length}`);
    console.log(
      "Truck availableCapacity: unchanged"
    );
    console.log(
      "Truck reservedCapacity: unchanged"
    );
    console.log(
      "Final ledger and truck capacity totals: verified"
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

full codes thik kore daow

<!-- Original message ID: abbdb81a-aac9-441a-9b7f-e87ba2eef760 -->

### 90. ChatGPT response — 2026-12-19 17:16:18 BDT

তোমার migration script-এ তিনটি বিষয় ঠিক করতে হবে:

1. `isActive: false` Truck-এর capacity mismatch-কে blocker না করে warning দেখাতে হবে, তবে তার কোনো active Shipment reservation থাকলে migration বন্ধ হবে।
2. প্রতিটি Shipment allocation ও Truck-এর `reservedCapacity` মিলিয়ে যাচাই করতে হবে।
3. Duplicate, stale এবং missing Truck reservation শনাক্ত করতে হবে।

নিচে সম্পূর্ণ সংশোধিত code দিলাম।

## `backfill-truck-reservations.ts`

**File path:**

```text
apps/api/scripts/backfill-truck-reservations.ts
```

আগের সব code replace করো।

<CodeBlock language="typescript" editable>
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
</CodeBlock>

## Step 1: Code save করে TypeScript check করো

`apps/api` terminal-এ:

```bash
npx tsc --noEmit
```

কোনো error থাকলে সেটি পাঠাবে। এখনই `--apply` চালাবে না।

## Step 2: আবার Dry-run চালাও

```bash
npx tsx scripts/backfill-truck-reservations.ts
```

তোমার আগের data অনুযায়ী আমরা আশা করছি:

- Allocated shipments: 7
- Expected reservations: 8
- Records to create: 8
- Inactive `TRK-001`: Warning
- Active Truck capacity mismatch: 0

তবে এগুলো প্রত্যাশিত ফলাফল, নিশ্চিত ফল নয়।

**গুরুত্বপূর্ণ:** Apply করার আগে API server বন্ধ রাখতে হবে, যাতে migration চলাকালে অন্য request দিয়ে Shipment allocation বা Truck capacity পরিবর্তিত না হয়। Dry-run report না দেখে Apply করবে না।

নতুন output পাঠাও।

<!-- Original message ID: 2dc035a1-8fe2-490d-8ad7-af205e4ca914 -->

### 91. User prompt / input — 2026-12-19 17:18:48 BDT

npx tsx scripts/backfill-truck-reservations.ts
◇ injected env (3) from .env

======================================
TRUCK RESERVATION LEDGER BACKFILL
======================================
Mode: DRY RUN
Connected to database: cold_chain

--- Database summary ---
Allocated shipments: 7
Trucks: 6
Existing reservation records: 0

--- Backfill report ---
Validated shipment reservations: 8
Records to create: 8
Records to update: 0
Records already correct: 0
Warnings: 1
Validation issues: 0

--- Warnings (non-blocking) ---
1. Inactive truck TRK-001: totalCapacity=100, availableCapacity=80, reservedCapacity=0. Historical capacity discrepancy requires separate review.

DRY RUN COMPLETE.
No reservation records or truck capacities were changed.
Validation passed. Review the report before applying the migration.

MongoDB connection closed.

<!-- Original message ID: f776de2b-3fed-4cb5-a8d9-0f450b344970 -->

### 92. ChatGPT response — 2026-12-19 17:19:00 BDT

দারুণ! তোমার Reservation Ledger Backfill-এর **Dry-run validation সফল হয়েছে।** <badge color="success">Validation passed</badge>

## Dry-run result

| বিষয় | ফলাফল |
|---|---:|
| Allocated shipments | 7 |
| Trucks | 6 |
| Expected reservation records | 8 |
| Records to create | 8 |
| Records to update | 0 |
| Validation issues | 0 |
| Warnings | 1 |

একটি warning আছে:

`TRK-001` inactive এবং এর historical capacity discrepancy রয়েছে। এই migration ওই truck-এর capacity পরিবর্তন করবে না।

## Step 1: Database backup নাও

Migration করার আগে `cold_chain` database-এর backup রাখো। MongoDB Compass অথবা `mongodump` ব্যবহার করতে পারো।

`MONGODB_URI`-এর credentials কাউকে পাঠানোর প্রয়োজন নেই।

## Step 2: Backend server বন্ধ করো

যে terminal-এ `npm run dev` চলছে সেখানে:

```bash
Ctrl + C
```

অন্য কোনো process যেন database-এর shipment বা truck allocation পরিবর্তন না করে।

## Step 3: Migration Apply করো

`apps/api` folder-এর terminal-এ চালাও:

```bash
npx tsx scripts/backfill-truck-reservations.ts --apply
```

<badge color="warning">Database modification</badge>

এই command ৮টি Reservation Ledger record তৈরি করার কথা। তবে Truck-এর `availableCapacity` এবং `reservedCapacity` পরিবর্তন করবে না।

Migration-এর ভেতরে consistency check ব্যর্থ হলে transaction rollback হবে।

## Step 4: Output পাঠাও

বিশেষ করে এই অংশগুলো দেখতে চাই:

```text
BACKFILL COMPLETED SUCCESSFULLY

Records created/upserted: 8
Truck availableCapacity: unchanged
Truck reservedCapacity: unchanged
Ledger ownership and aggregate reserved capacity verified.
```

**এখন শুধু Apply command চালিয়ে output পাঠাও।** এরপর Rescue Execution-এ shipment-owned reservation release এবং replacement reservation তৈরি যুক্ত করব।

<!-- Original message ID: 5fdda709-dd8b-4925-ba8d-03c512aff39e -->

### 93. User prompt / input — 2026-12-19 17:21:20 BDT

npx tsx scripts/backfill-truck-reservations.ts --apply
◇ injected env (3) from .env

======================================
TRUCK RESERVATION LEDGER BACKFILL
======================================
Mode: APPLY
Connected to database: cold_chain

--- Database summary ---
Allocated shipments: 7
Trucks: 6
Existing reservation records: 0

--- Backfill report ---
Validated shipment reservations: 8
Records to create: 8
Records to update: 0
Records already correct: 0
Warnings: 1
Validation issues: 0

--- Warnings (non-blocking) ---
1. Inactive truck TRK-001: totalCapacity=100, availableCapacity=80, reservedCapacity=0. Historical capacity discrepancy requires separate review.

--- Database summary ---
Allocated shipments: 7
Trucks: 6
Existing reservation records: 0

======================================
BACKFILL COMPLETED SUCCESSFULLY
======================================
Records created/upserted: 8
Truck availableCapacity: unchanged
Truck reservedCapacity: unchanged
Ledger ownership and aggregate reserved capacity verified.

MongoDB connection closed.

<!-- Original message ID: 3f68d2db-d14b-4f59-964c-4679e5589980 -->

### 94. ChatGPT response — 2026-12-19 17:21:39 BDT

চমৎকার! <badge color="success">Ledger Backfill Successful</badge>

তোমার database-এ ৮টি Reservation Ledger record তৈরি হয়েছে। Truck-এর aggregate capacity অপরিবর্তিত রয়েছে এবং final consistency verification পাস করেছে।

এবার সবচেয়ে গুরুত্বপূর্ণ পরিবর্তন: **Rescue Execution-কে Reservation Ledger-এর সঙ্গে যুক্ত করা।**

এখন থেকে কোনো Emergency-এর কারণে truck capacity release হলে শুধু সংশ্লিষ্ট Shipment-এর reservation কমবে। অন্য Shipment-এর reservation পরিবর্তন হবে না।

## Step 1: `rescue-execution.service.ts` সম্পূর্ণ replace করো

**Path:**

```text
apps/api/src/modules/rescue/rescue-execution.service.ts
```

নিচের সম্পূর্ণ code বসাও।

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import TruckCapacityReservationService from "../trucks/truck-capacity-reservation.service";

import { RescuePlanStatus } from "./rescue.interface";
import { EmergencyStatus } from "../emergencies/emergency.interface";
import { ShipmentStatus } from "../shipments/shipment.interface";
import { TruckStatus } from "../trucks/truck.interface";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class RescueExecutionService {
  // Validate ordered truck route during execution
  private isRouteCompatible(
    routeHubIds: string[],
    currentHubId: string,
    originHubId: string,
    destinationHubId: string
  ): boolean {
    if (
      !Array.isArray(routeHubIds) ||
      routeHubIds.length === 0 ||
      !currentHubId ||
      !originHubId ||
      !destinationHubId
    ) {
      return false;
    }

    const currentIndex = routeHubIds.indexOf(currentHubId);

    if (currentIndex === -1) {
      return false;
    }

    const originIndex = routeHubIds.indexOf(
      originHubId,
      currentIndex
    );

    if (originIndex === -1) {
      return false;
    }

    const destinationIndex = routeHubIds.indexOf(
      destinationHubId,
      originIndex + 1
    );

    return destinationIndex !== -1;
  }

  // Validate positive safe integer pallet count
  private isValidPalletCount(value: number): boolean {
    return Number.isSafeInteger(value) && value > 0;
  }

  // Normalize truck number for safe comparison
  private normalizeTruckNumber(value: string): string {
    return value.trim().toUpperCase();
  }

  async executeRescuePlan(
    rescuePlanId: string,
    executedBy: string
  ) {
    // 1. Validate input
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    if (
      typeof executedBy !== "string" ||
      executedBy.trim().length < 2 ||
      executedBy.trim().length > 100
    ) {
      throw new AppError("Invalid executor name", 400);
    }

    const actor = executedBy.trim();

    const session = await mongoose.startSession();

    try {
      let executionResult:
        | {
            rescuePlan: any;
            shipment: any;
            emergency: {
              id: mongoose.Types.ObjectId;
              status: EmergencyStatus;
            };
            message: string;
          }
        | undefined;

      // All operations execute inside one MongoDB transaction.
      await session.withTransaction(async () => {

        // 2. Atomically claim the approved rescue plan.
        const rescuePlan = await RescuePlan.findOneAndUpdate(
          {
            _id: rescuePlanId,
            status: RescuePlanStatus.APPROVED,
            allocatedPallets: { $gt: 0 },
            $expr: {
              $eq: ["$allocatedPallets", "$requiredPallets"],
            },
          },
          {
            $set: {
              status: RescuePlanStatus.EXECUTED,
              executedAt: new Date(),
              executionNotes:
                `Database allocation reassignment executed by ${actor}. Physical cargo transfer confirmation is pending.`,
            },
          },
          {
            returnDocument: "after",
            session,
            runValidators: true,
          }
        );

        if (!rescuePlan) {
          throw new AppError(
            "Rescue plan not found, not approved, incomplete, or already processed",
            409
          );
        }

        // 3. Validate rescue plan structure.
        if (
          !Array.isArray(rescuePlan.affectedTrucks) ||
          !Array.isArray(rescuePlan.assignments) ||
          rescuePlan.affectedTrucks.length === 0 ||
          rescuePlan.assignments.length === 0
        ) {
          throw new AppError(
            "Rescue plan has no affected trucks or replacement assignments",
            409
          );
        }

        const affectedTruckIds = new Set<string>();
        const assignmentTruckIds = new Set<string>();

        let affectedPallets = 0;
        let assignedPallets = 0;

        // Validate affected truck allocations.
        for (const affected of rescuePlan.affectedTrucks) {
          const truckId = affected.truckId.toString();

          if (
            !this.isValidPalletCount(affected.palletCount) ||
            affectedTruckIds.has(truckId) ||
            !affected.truckNumber
          ) {
            throw new AppError(
              "Invalid or duplicate affected truck allocation",
              409
            );
          }

          affectedTruckIds.add(truckId);
          affectedPallets += affected.palletCount;

          if (!Number.isSafeInteger(affectedPallets)) {
            throw new AppError(
              "Affected pallet total exceeds the safe integer limit",
              409
            );
          }
        }

        // Validate replacement assignments.
        for (const assignment of rescuePlan.assignments) {
          const truckId = assignment.truckId.toString();

          if (
            !this.isValidPalletCount(assignment.palletCount) ||
            assignmentTruckIds.has(truckId) ||
            !assignment.truckNumber
          ) {
            throw new AppError(
              "Invalid or duplicate replacement truck assignment",
              409
            );
          }

          if (affectedTruckIds.has(truckId)) {
            throw new AppError(
              "An affected truck cannot be used as a replacement truck",
              409
            );
          }

          if (
            !assignment.compatibility?.temperatureCompatible ||
            !assignment.compatibility?.routeCompatible
          ) {
            throw new AppError(
              `Incompatible replacement truck: ${assignment.truckNumber}`,
              409
            );
          }

          assignmentTruckIds.add(truckId);
          assignedPallets += assignment.palletCount;

          if (!Number.isSafeInteger(assignedPallets)) {
            throw new AppError(
              "Assigned pallet total exceeds the safe integer limit",
              409
            );
          }
        }

        // Validate total pallet counts.
        if (
          !this.isValidPalletCount(rescuePlan.requiredPallets) ||
          !this.isValidPalletCount(rescuePlan.allocatedPallets) ||
          rescuePlan.unallocatedPallets !== 0 ||
          affectedPallets !== rescuePlan.requiredPallets ||
          assignedPallets !== rescuePlan.requiredPallets ||
          assignedPallets !== rescuePlan.allocatedPallets
        ) {
          throw new AppError(
            "Rescue plan pallet allocation is inconsistent",
            409
          );
        }

        // 4. Validate active emergency.
        const emergency = await Emergency.findOne({
          _id: rescuePlan.emergencyId,
          shipmentId: rescuePlan.shipmentId,
          status: {
            $in: [
              EmergencyStatus.REPORTED,
              EmergencyStatus.INVESTIGATING,
              EmergencyStatus.ACTION_REQUIRED,
            ],
          },
        }).session(session);

        if (!emergency) {
          throw new AppError(
            "Emergency not found or is no longer active",
            409
          );
        }

        // 5. Validate disrupted shipment.
        const shipment = await Shipment.findOne({
          _id: rescuePlan.shipmentId,
          status: ShipmentStatus.DISRUPTED,
        }).session(session);

        if (!shipment) {
          throw new AppError(
            "Shipment not found or is not disrupted",
            409
          );
        }

        // 6. Verify shipment allocation invariants.
        if (
          !this.isValidPalletCount(shipment.palletCount) ||
          !this.isValidPalletCount(shipment.allocatedPallets) ||
          shipment.allocatedPallets !== shipment.palletCount
        ) {
          throw new AppError(
            "Shipment must have a complete and valid allocation before rescue execution",
            409
          );
        }

        const currentAllocationTruckIds = new Set<string>();

        const currentAllocatedPallets = shipment.allocations.reduce(
          (total, allocation) => {
            const truckId = allocation.truckId.toString();

            if (
              !this.isValidPalletCount(allocation.palletCount) ||
              currentAllocationTruckIds.has(truckId)
            ) {
              throw new AppError(
                "Shipment contains an invalid or duplicate truck allocation",
                409
              );
            }

            currentAllocationTruckIds.add(truckId);

            return total + allocation.palletCount;
          },
          0
        );

        if (
          !Number.isSafeInteger(currentAllocatedPallets) ||
          currentAllocatedPallets !== shipment.allocatedPallets
        ) {
          throw new AppError(
            "Shipment allocation total is inconsistent",
            409
          );
        }

        // 7. Verify Reservation Ledger against current shipment allocations.
        const shipmentReservations =
          await TruckCapacityReservationService.getShipmentReservations(
            shipment._id,
            session
          );

        const activeReservationMap = new Map<
          string,
          {
            truckNumber: string;
            reservedPallets: number;
          }
        >();

        for (const reservation of shipmentReservations) {
          if (
            !Number.isSafeInteger(reservation.reservedPallets) ||
            reservation.reservedPallets < 0
          ) {
            throw new AppError(
              `Invalid reservation quantity for ${reservation.truckNumber}`,
              409
            );
          }

          if (reservation.reservedPallets === 0) {
            continue;
          }

          const truckId = reservation.truckId.toString();

          if (activeReservationMap.has(truckId)) {
            throw new AppError(
              `Duplicate reservation found for truck ${reservation.truckNumber}`,
              409
            );
          }

          activeReservationMap.set(truckId, {
            truckNumber: reservation.truckNumber,
            reservedPallets: reservation.reservedPallets,
          });
        }

        // Every shipment allocation must have an exact matching reservation.
        for (const allocation of shipment.allocations) {
          const reservation = activeReservationMap.get(
            allocation.truckId.toString()
          );

          if (
            !reservation ||
            reservation.reservedPallets !== allocation.palletCount ||
            this.normalizeTruckNumber(reservation.truckNumber) !==
              this.normalizeTruckNumber(allocation.truckNumber)
          ) {
            throw new AppError(
              `Reservation Ledger does not match shipment allocation for ${allocation.truckNumber}`,
              409
            );
          }
        }

        // No extra active reservation may exist outside shipment allocations.
        if (
          activeReservationMap.size !== shipment.allocations.length
        ) {
          throw new AppError(
            "Shipment has additional reservations not present in its allocation list",
            409
          );
        }

        // 8. Validate emergency affected trucks.
        if (
          emergency.affectedTrucks.length !==
          rescuePlan.affectedTrucks.length
        ) {
          throw new AppError(
            "Emergency affected truck list has changed",
            409
          );
        }

        for (const affected of rescuePlan.affectedTrucks) {
          const emergencyTruck = emergency.affectedTrucks.find(
            (item) =>
              item.truckId.toString() ===
              affected.truckId.toString()
          );

          if (
            !emergencyTruck ||
            emergencyTruck.palletCount !== affected.palletCount ||
            emergencyTruck.truckNumber !== affected.truckNumber
          ) {
            throw new AppError(
              `Emergency allocation changed: ${affected.truckNumber}`,
              409
            );
          }

          const currentAllocation = shipment.allocations.find(
            (allocation) =>
              allocation.truckId.toString() ===
              affected.truckId.toString()
          );

          if (
            !currentAllocation ||
            currentAllocation.palletCount < affected.palletCount ||
            this.normalizeTruckNumber(currentAllocation.truckNumber) !==
              this.normalizeTruckNumber(affected.truckNumber)
          ) {
            throw new AppError(
              `Shipment allocation changed: ${affected.truckNumber}`,
              409
            );
          }
        }

        // 9. Validate and reserve replacement truck capacity.
        for (const assignment of rescuePlan.assignments) {

          // Fetch latest replacement truck state.
          const candidateTruck = await Truck.findOne({
            _id: assignment.truckId,
            truckNumber: assignment.truckNumber,
            isActive: true,
            status: TruckStatus.AVAILABLE,
          }).session(session);

          if (!candidateTruck) {
            throw new AppError(
              `Replacement truck not found or unavailable: ${assignment.truckNumber}`,
              409
            );
          }

          const currentHubId =
            candidateTruck.currentLocation?.hubId ?? "";

          const routeHubIds = [
            ...(candidateTruck.routeHubIds ?? []),
          ];

          // Validate ordered route.
          const routeCompatible = this.isRouteCompatible(
            routeHubIds,
            currentHubId,
            shipment.originHubId,
            shipment.destinationHubId
          );

          if (!routeCompatible) {
            throw new AppError(
              `Replacement truck route is no longer compatible: ${assignment.truckNumber}`,
              409
            );
          }

          // Validate temperature compatibility.
          const temperatureCompatible =
            candidateTruck.temperatureRange.minCelsius <=
              shipment.requiredTemperatureRange.minCelsius &&
            candidateTruck.temperatureRange.maxCelsius >=
              shipment.requiredTemperatureRange.maxCelsius &&
            candidateTruck.currentTemperature >=
              shipment.requiredTemperatureRange.minCelsius &&
            candidateTruck.currentTemperature <=
              shipment.requiredTemperatureRange.maxCelsius;

          if (!temperatureCompatible) {
            throw new AppError(
              `Replacement truck temperature is no longer compatible: ${assignment.truckNumber}`,
              409
            );
          }

          // Atomically reserve aggregate truck capacity.
          const reserveResult = await Truck.updateOne(
            {
              _id: assignment.truckId,
              truckNumber: assignment.truckNumber,
              isActive: true,
              status: TruckStatus.AVAILABLE,

              availableCapacity: {
                $gte: assignment.palletCount,
              },

              "temperatureRange.minCelsius": {
                $lte: shipment.requiredTemperatureRange.minCelsius,
              },

              "temperatureRange.maxCelsius": {
                $gte: shipment.requiredTemperatureRange.maxCelsius,
              },

              currentTemperature: {
                $gte: shipment.requiredTemperatureRange.minCelsius,
                $lte: shipment.requiredTemperatureRange.maxCelsius,
              },

              // Exact route array match preserves route ordering.
              routeHubIds,

              // Verify current location has not changed.
              "currentLocation.hubId": currentHubId,
            },
            {
              $inc: {
                availableCapacity: -assignment.palletCount,
                reservedCapacity: assignment.palletCount,
              },
            },
            {
              session,
              runValidators: true,
            }
          );

          if (reserveResult.modifiedCount !== 1) {
            throw new AppError(
              `Replacement truck changed or is no longer eligible: ${assignment.truckNumber}`,
              409
            );
          }

          // Add shipment-owned reservation.
          // This runs in the same transaction as aggregate capacity update.
          await TruckCapacityReservationService.addReservation({
            shipmentId: shipment._id,
            truckId: assignment.truckId,
            truckNumber: assignment.truckNumber,
            quantity: assignment.palletCount,
            session,
          });

          // Replacement truck capacity audit.
          await AuditLogService.createAuditLog(
            {
              action: AuditAction.TRUCK_CAPACITY_RESERVED,
              resourceType: "TRUCK",
              resourceId: assignment.truckId.toString(),
              actor,
              description:
                "Replacement truck capacity reserved during rescue execution",
              metadata: {
                rescuePlanId: rescuePlan._id.toString(),
                shipmentId: shipment._id.toString(),
                truckNumber: assignment.truckNumber,
                palletCount: assignment.palletCount,
                currentHubId,
                routeHubIds,
              },
            },
            session
          );
        }

        // 10. Release capacity owned by this shipment only.
        for (const affected of rescuePlan.affectedTrucks) {

          // First release the exact shipment-owned reservation.
          // If this reservation does not exist or is insufficient,
          // the transaction will abort.
          await TruckCapacityReservationService.releaseReservation({
            shipmentId: shipment._id,
            truckId: affected.truckId,
            truckNumber: affected.truckNumber,
            quantity: affected.palletCount,
            session,
          });

          // Then update aggregate truck capacity.
          const releaseResult = await Truck.updateOne(
            {
              _id: affected.truckId,
              truckNumber: affected.truckNumber,

              reservedCapacity: {
                $gte: affected.palletCount,
              },

              $expr: {
                $lte: [
                  {
                    $add: [
                      "$availableCapacity",
                      affected.palletCount,
                    ],
                  },
                  "$totalCapacity",
                ],
              },
            },
            {
              $inc: {
                availableCapacity: affected.palletCount,
                reservedCapacity: -affected.palletCount,
              },
            },
            {
              session,
              runValidators: true,
            }
          );

          if (releaseResult.modifiedCount !== 1) {
            throw new AppError(
              `Unable to release aggregate truck capacity: ${affected.truckNumber}`,
              409
            );
          }

          // Capacity release audit.
          await AuditLogService.createAuditLog(
            {
              action: AuditAction.TRUCK_CAPACITY_RELEASED,
              resourceType: "TRUCK",
              resourceId: affected.truckId.toString(),
              actor,
              description:
                "Shipment-owned truck capacity reservation released during rescue execution",
              metadata: {
                rescuePlanId: rescuePlan._id.toString(),
                shipmentId: shipment._id.toString(),
                truckNumber: affected.truckNumber,
                palletCount: affected.palletCount,
              },
            },
            session
          );
        }

        // 11. Rebuild shipment allocations.
        const updatedAllocations = shipment.allocations.map(
          (allocation) => ({
            truckId: allocation.truckId,
            truckNumber: allocation.truckNumber,
            palletCount: allocation.palletCount,
          })
        );

        // Remove affected pallets from old trucks.
        for (const affected of rescuePlan.affectedTrucks) {
          const allocationIndex = updatedAllocations.findIndex(
            (allocation) =>
              allocation.truckId.toString() ===
              affected.truckId.toString()
          );

          if (allocationIndex === -1) {
            throw new AppError(
              `Affected allocation not found: ${affected.truckNumber}`,
              409
            );
          }

          updatedAllocations[allocationIndex].palletCount -=
            affected.palletCount;

          if (updatedAllocations[allocationIndex].palletCount < 0) {
            throw new AppError(
              `Affected allocation cannot become negative: ${affected.truckNumber}`,
              409
            );
          }

          if (updatedAllocations[allocationIndex].palletCount === 0) {
            updatedAllocations.splice(allocationIndex, 1);
          }
        }

        // Add replacement truck allocations.
        // Merge with an existing allocation if the same truck
        // already carries other pallets for this shipment.
        for (const assignment of rescuePlan.assignments) {
          const existingIndex = updatedAllocations.findIndex(
            (allocation) =>
              allocation.truckId.toString() ===
              assignment.truckId.toString()
          );

          if (existingIndex !== -1) {
            updatedAllocations[existingIndex].palletCount +=
              assignment.palletCount;
          } else {
            updatedAllocations.push({
              truckId: assignment.truckId,
              truckNumber: assignment.truckNumber,
              palletCount: assignment.palletCount,
            });
          }
        }

        // 12. Verify final shipment allocation invariants.
        const finalAllocatedPallets = updatedAllocations.reduce(
          (total, allocation) => {
            if (!this.isValidPalletCount(allocation.palletCount)) {
              throw new AppError(
                "Final shipment allocation contains an invalid pallet count",
                409
              );
            }

            return total + allocation.palletCount;
          },
          0
        );

        const finalTruckIds = updatedAllocations.map(
          (allocation) => allocation.truckId.toString()
        );

        if (
          !Number.isSafeInteger(finalAllocatedPallets) ||
          finalAllocatedPallets !== shipment.palletCount ||
          finalAllocatedPallets !== shipment.allocatedPallets ||
          new Set(finalTruckIds).size !== finalTruckIds.length
        ) {
          throw new AppError(
            "Final shipment allocation invariant failed",
            409
          );
        }

        shipment.allocations = updatedAllocations;

        // Keep shipment DISRUPTED until physical transfer confirmation.
        await shipment.save({ session });

        // 13. Verify the final ledger matches the updated shipment.
        const finalShipmentReservations =
          await TruckCapacityReservationService.getShipmentReservations(
            shipment._id,
            session
          );

        const finalReservationMap = new Map<
          string,
          number
        >();

        for (const reservation of finalShipmentReservations) {
          if (reservation.reservedPallets === 0) {
            continue;
          }

          const truckId = reservation.truckId.toString();

          if (finalReservationMap.has(truckId)) {
            throw new AppError(
              `Duplicate final reservation for ${reservation.truckNumber}`,
              409
            );
          }

          finalReservationMap.set(
            truckId,
            reservation.reservedPallets
          );
        }

        if (
          finalReservationMap.size !== updatedAllocations.length
        ) {
          throw new AppError(
            "Final reservation ledger count does not match shipment allocations",
            409
          );
        }

        for (const allocation of updatedAllocations) {
          const reservedPallets = finalReservationMap.get(
            allocation.truckId.toString()
          );

          if (reservedPallets !== allocation.palletCount) {
            throw new AppError(
              `Final reservation mismatch for ${allocation.truckNumber}`,
              409
            );
          }
        }

        // 14. Keep emergency ACTION_REQUIRED.
        const emergencyUpdate = await Emergency.updateOne(
          {
            _id: emergency._id,
            status: {
              $in: [
                EmergencyStatus.REPORTED,
                EmergencyStatus.INVESTIGATING,
                EmergencyStatus.ACTION_REQUIRED,
              ],
            },
          },
          {
            $set: {
              status: EmergencyStatus.ACTION_REQUIRED,
              resolutionNotes:
                `Cargo allocation reassigned through rescue plan ${rescuePlan._id}. Physical cargo transfer confirmation is pending.`,
            },
          },
          {
            session,
            runValidators: true,
          }
        );

        if (emergencyUpdate.modifiedCount !== 1) {
          throw new AppError(
            "Emergency status changed during rescue execution",
            409
          );
        }

        // 15. Shipment reassignment audit.
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.SHIPMENT_REASSIGNED,
            resourceType: "SHIPMENT",
            resourceId: shipment._id.toString(),
            actor,
            description:
              "Shipment allocation reassigned through rescue execution",
            metadata: {
              rescuePlanId: rescuePlan._id.toString(),
              emergencyId: emergency._id.toString(),
              previousAffectedTrucks: rescuePlan.affectedTrucks.map(
                (item) => ({
                  truckNumber: item.truckNumber,
                  palletCount: item.palletCount,
                })
              ),
              replacementTrucks: rescuePlan.assignments.map(
                (item) => ({
                  truckNumber: item.truckNumber,
                  palletCount: item.palletCount,
                })
              ),
            },
          },
          session
        );

        // 16. Rescue execution audit.
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.DISPATCHER_OVERRIDE,
            resourceType: "RESCUE_PLAN",
            resourceId: rescuePlan._id.toString(),
            actor,
            description: "Rescue plan executed successfully",
            metadata: {
              emergencyId: emergency._id.toString(),
              shipmentId: shipment._id.toString(),
              requiredPallets: rescuePlan.requiredPallets,
              executedBy: actor,
              physicalTransferConfirmed: false,
            },
          },
          session
        );

        executionResult = {
          rescuePlan,
          shipment,
          emergency: {
            id: emergency._id,
            status: EmergencyStatus.ACTION_REQUIRED,
          },
          message:
            "Rescue plan executed successfully. Physical cargo transfer confirmation is pending.",
        };
      });

      if (!executionResult) {
        throw new AppError(
          "Rescue execution did not produce a result",
          500
        );
      }

      return executionResult;
    } finally {
      await session.endSession();
    }
  }
}

export default new RescueExecutionService();
</CodeBlock>

## Step 2: এখন কী কী নিরাপত্তা যুক্ত হলো?

| বিষয় | নতুন আচরণ |
|---|---|
| Replacement reservation | Truck capacity ও Shipment ledger একসঙ্গে update |
| Affected truck release | শুধু সংশ্লিষ্ট Shipment-এর reservation release |
| Ledger missing | `409 Conflict`, transaction rollback |
| Insufficient owned reservation | `409 Conflict`, transaction rollback |
| Route changed | Execution প্রত্যাখ্যান |
| Temperature changed | Execution প্রত্যাখ্যান |
| Final allocation mismatch | Transaction rollback |
| Final ledger mismatch | Transaction rollback |

**উদাহরণ:** একই Truck-এ Shipment A-এর ৫ pallets এবং Shipment B-এর ১০ pallets reserved থাকলে, Shipment A rescue execution-এ শুধু ৫ pallets release হবে। Shipment B-এর reservation ১০-ই থাকবে।

## Step 3: TypeScript check

প্রথমে `apps/api` terminal-এ চালাও:

```bash
npx tsc --noEmit
```

তারপর:

```bash
npm run build
```

<badge color="success">Expected</badge> কোনো TypeScript বা build error থাকবে না।

## গুরুত্বপূর্ণ: এখনই পুরোনো Rescue Plan execute করবে না

আগের Rescue Plan-গুলো Ledger তৈরি হওয়ার আগে execute হয়েছিল। যদিও migration বর্তমানে সব active Shipment allocation-এর ledger তৈরি করেছে, তাদের final state নতুন service-এর সঙ্গে সামঞ্জস্যপূর্ণ কি না আবার যাচাই করতে হবে।

প্রথমে build result পাঠাও। এরপর আমরা test করব:

1. একটি Shipment-এর partial reservation release।
2. অন্য Shipment-এর reservation অক্ষত থাকা।
3. Replacement truck-এর ledger entry তৈরি।
4. কোনো ধাপে failure হলে সব পরিবর্তন rollback।
5. একই Rescue Plan-এ concurrent execution।

এই testগুলো সফল না হওয়া পর্যন্ত Reservation Ledger integration-কে fully verified বলব না।

<!-- Original message ID: 475e0eb3-b10c-48ec-8228-25a7fc2f0c43 -->

### 95. User prompt / input — 2026-12-19 17:24:16 BDT

build done

<!-- Original message ID: 52e18792-191c-405e-9de0-076ff7a178ec -->

### 96. ChatGPT response — 2026-12-19 17:24:21 BDT

চমৎকার! `rescue-execution.service.ts`-এর TypeScript check এবং build সফল হয়েছে। <badge color="success">Build passed</badge>

এখন Reservation Ledger-এর integration যাচাই করব। নতুন করে কোনো data তৈরি করার আগে backfill সঠিকভাবে কাজ করছে কি না এবং দ্বিতীয়বার চালালেও duplicate record তৈরি হচ্ছে কি না পরীক্ষা করা জরুরি।

### Step 1: Migration পুনরায় Dry-run করো

`apps/api` terminal-এ চালাও:

```bash
npx tsx scripts/backfill-truck-reservations.ts
```

এবার প্রত্যাশিত ফলাফল:

| বিষয় | Expected |
|---|---:|
| Existing reservation records | 8 |
| Records to create | 0 |
| Records to update | 0 |
| Records already correct | 8 |
| Validation issues | 0 |

Inactive `TRK-001`-এর historical capacity warning থাকতে পারে। সেটি আমরা আলাদাভাবে দেখব।

**এখন শুধু এই command চালিয়ে output পাঠাও।** এরপর নতুন test Shipment দিয়ে Reservation Ledger-এর reserve, release এবং rollback পরীক্ষা করব।

<!-- Original message ID: ff485300-e746-4a9d-b5f8-59215696ef8d -->

### 97. User prompt / input — 2026-12-19 18:28:57 BDT

$ npx tsx scripts/backfill-truck-reservations.ts
◇ injected env (3) from .env

======================================
TRUCK RESERVATION LEDGER BACKFILL
======================================
Mode: DRY RUN
Connected to database: cold_chain

--- Database summary ---
Allocated shipments: 7
Trucks: 6
Existing reservation records: 8

--- Backfill report ---
Validated shipment reservations: 8
Records to create: 0
Records to update: 0
Records already correct: 8
Warnings: 1
Validation issues: 0

--- Warnings (non-blocking) ---
1. Inactive truck TRK-001: totalCapacity=100, availableCapacity=80, reservedCapacity=0. Historical capacity discrepancy requires separate review.

DRY RUN COMPLETE.
No reservation records or truck capacities were changed.
Validation passed. Review the report before applying the migration.

MongoDB connection closed.

<!-- Original message ID: 6b31c154-04ee-4f2b-9aa7-f1d3e8f8f605 -->

### 98. ChatGPT response — 2026-12-19 18:29:08 BDT

দারুণ! তোমার Reservation Ledger Backfill এখন সঠিকভাবে কাজ করছে। <badge color="success">PASSED</badge>

বিশেষ করে দ্বিতীয়বার Dry-run চালিয়ে আমরা নিশ্চিত হয়েছি যে migration পুনরায় চালালেও duplicate record তৈরি হচ্ছে না।

## Backfill verification

| বিষয় | ফলাফল |
|---|---:|
| Existing reservation records | 8 |
| Records to create | 0 |
| Records to update | 0 |
| Records already correct | 8 |
| Validation issues | 0 |

`TRK-001`-এর inactive historical capacity warning এখনো আছে। তবে সেটি migration-এর blocker নয় এবং এর capacity পরিবর্তন করা হয়নি।

## পরবর্তী কাজ: নতুন Allocation ও Rescue পরীক্ষা

এবার নিশ্চিত করব নতুন Shipment allocation হলে Ledger-এ স্বয়ংক্রিয়ভাবে reservation তৈরি হয় এবং Rescue Execution হলে শুধু সংশ্লিষ্ট Shipment-এর reservation release হয়।

### Step 1: নতুন Test Shipment তৈরি করো

Backend server চালু করো:

```bash
npm run dev
```

তারপর Postman-এ:

**POST** `/api/shipments`

Body → raw → JSON:

```json
{
  "shipmentNumber": "SHP-LEDGER-TEST-001",
  "customerName": "Reservation Ledger Test",
  "cargoType": "Frozen Food",
  "palletCount": 5,
  "requiredTemperatureRange": {
    "minCelsius": -25,
    "maxCelsius": -15
  },
  "originHubId": "DHAKA",
  "destinationHubId": "CHITTAGONG",
  "priority": "HIGH"
}
```

Expected status:

```text
PENDING
allocatedPallets: 0
```

Shipment তৈরি হলে response পাঠাও।

এরপর allocation করে পরীক্ষা করব যে Truck capacity update এবং Reservation Ledger creation একই transaction-এ হচ্ছে কি না।

<!-- Original message ID: 11d7077c-ce43-4dce-a5a9-84be252f956c -->

### 99. User prompt / input — 2026-12-19 18:31:42 BDT

{
    "success": true,
    "message": "Shipment created successfully",
    "data": {
        "shipmentNumber": "SHP-LEDGER-TEST-001",
        "customerName": "Reservation Ledger Test",
        "cargoType": "Frozen Food",
        "palletCount": 5,
        "allocatedPallets": 0,
        "requiredTemperatureRange": {
            "minCelsius": -25,
            "maxCelsius": -15
        },
        "originHubId": "DHAKA",
        "destinationHubId": "CHITTAGONG",
        "priority": "HIGH",
        "status": "PENDING",
        "allocations": [],
        "_id": "6b26790fa94dfe9779375026",
        "createdAt": "2026-12-19T12:31:11.823Z",
        "updatedAt": "2026-12-19T12:31:11.823Z",
        "__v": 0
    }
}

<!-- Original message ID: 69c3ff8f-f05e-404a-86e9-b1d6222e2658 -->

### 100. ChatGPT response — 2026-12-19 18:31:43 BDT

নতুন Test Shipment সফলভাবে তৈরি হয়েছে। <badge color="success">Created</badge>

- Shipment: `SHP-LEDGER-TEST-001`
- Shipment ID: `6b26790fa94dfe9779375026`
- Required pallets: 5
- Status: `PENDING`

### Step 2: Compatible Truck check

Postman-এ পাঠাও:

**GET**

```http
/api/shipments/6b26790fa94dfe9779375026/compatible-trucks
```

Response পাঠাও। এরপর allocation করে যাচাই করব নতুন Shipment-এর জন্য Reservation Ledger তৈরি হয়েছে কি না।

<!-- Original message ID: f7cbee7b-154e-4b71-bc28-758a0d03553f -->

### 101. User prompt / input — 2026-12-19 18:33:05 BDT

{
    "success": true,
    "message": "Compatible trucks retrieved successfully",
    "data": [
        {
            "currentLocation": {
                "hubId": "DHAKA"
            },
            "_id": "6b2534d536f7057035794fd2",
            "truckNumber": "TRK-AUDIT-001",
            "totalCapacity": 20,
            "availableCapacity": 20,
            "reservedCapacity": 0,
            "temperatureRange": {
                "minCelsius": -30,
                "maxCelsius": -15
            },
            "currentTemperature": -20,
            "status": "AVAILABLE",
            "routeHubIds": [
                "DHAKA",
                "CHITTAGONG"
            ],
            "isActive": true,
            "createdAt": "2026-12-18T13:27:49.326Z",
            "updatedAt": "2026-12-19T06:08:21.192Z",
            "__v": 0
        },
        {
            "currentLocation": {
                "hubId": "DHAKA"
            },
            "_id": "6b255c64dc70937acb8aae45",
            "truckNumber": "TRK-RESCUE-001",
            "totalCapacity": 20,
            "availableCapacity": 5,
            "reservedCapacity": 15,
            "temperatureRange": {
                "minCelsius": -30,
                "maxCelsius": -10
            },
            "currentTemperature": -20,
            "status": "AVAILABLE",
            "routeHubIds": [
                "DHAKA",
                "CHITTAGONG"
            ],
            "isActive": true,
            "createdAt": "2026-12-18T16:16:36.100Z",
            "updatedAt": "2026-12-19T06:08:21.152Z",
            "__v": 0
        }
    ]
}

<!-- Original message ID: 856ed818-b229-42ee-912e-c4ea936ac04c -->

### 102. ChatGPT response — 2026-12-19 18:33:07 BDT

দুটি compatible truck পাওয়া গেছে। নতুন test-এর জন্য `TRK-AUDIT-001` ব্যবহার করব।

- Available capacity: 20 pallets
- Required capacity: 5 pallets
- Temperature: Compatible
- Route: DHAKA → CHITTAGONG

### Step 3: Shipment allocate করো

**Method:** `POST`

```http
/api/shipments/6b26790fa94dfe9779375026/allocate
```

**Headers:**

| Key | Value |
|---|---|
| Content-Type | application/json |
| Idempotency-Key | `alloc-ledger-test-001` |

**Body:** `none`

Request পাঠানোর পর response পাঠাও।

এরপর যাচাই করব:
- Truck-এর available capacity ২০ থেকে ১৫ হয়েছে কি না।
- Reserved capacity ০ থেকে ৫ হয়েছে কি না।
- Reservation Ledger-এ Shipment-এর নামে ৫ pallets তৈরি হয়েছে কি না।

<!-- Original message ID: c1f118f2-4d30-4b39-935a-12cceba1a3ec -->

### 103. User prompt / input — 2026-12-19 18:34:36 BDT

{
    "success": true,
    "message": "Shipment allocated successfully",
    "data": {
        "_id": "6b26790fa94dfe9779375026",
        "shipmentNumber": "SHP-LEDGER-TEST-001",
        "customerName": "Reservation Ledger Test",
        "cargoType": "Frozen Food",
        "palletCount": 5,
        "allocatedPallets": 5,
        "requiredTemperatureRange": {
            "minCelsius": -25,
            "maxCelsius": -15
        },
        "originHubId": "DHAKA",
        "destinationHubId": "CHITTAGONG",
        "priority": "HIGH",
        "status": "BOOKED",
        "allocations": [
            {
                "truckId": "6b2534d536f7057035794fd2",
                "truckNumber": "TRK-AUDIT-001",
                "palletCount": 5
            }
        ],
        "createdAt": "2026-12-19T12:31:11.823Z",
        "updatedAt": "2026-12-19T12:34:23.434Z",
        "__v": 0
    }
}

<!-- Original message ID: eecfb706-3126-45be-8452-8bb492ca8bd3 -->

### 104. ChatGPT response — 2026-12-19 18:34:42 BDT

Shipment allocation সফল হয়েছে। <badge color="success">BOOKED</badge>

এখন Reservation Ledger-এর সঙ্গে বাস্তব database data মিলিয়ে দেখব।

### Step 4: Truck capacity যাচাই করো

Postman-এ পাঠাও:

**GET**

```http
/api/trucks
```

`TRK-AUDIT-001`-এর জন্য প্রত্যাশিত:

| Field | Expected |
|---|---:|
| totalCapacity | 20 |
| availableCapacity | 15 |
| reservedCapacity | 5 |

### Step 5: Reservation Ledger যাচাই করো

MongoDB Compass খুলে:

1. Database `cold_chain` নির্বাচন করো।
2. Collection `truckcapacityreservations` খোলো।
3. Filter box-এ দাও:

```javascript
{
  shipmentId: ObjectId("6b26790fa94dfe9779375026"),
  truckId: ObjectId("6b2534d536f7057035794fd2")
}
```

প্রত্যাশিত record:

```json
{
  "shipmentId": "6b26790fa94dfe9779375026",
  "truckId": "6b2534d536f7057035794fd2",
  "truckNumber": "TRK-AUDIT-001",
  "reservedPallets": 5
}
```

এগুলো এখনো প্রত্যাশিত মান; database থেকে যাচাই করতে হবে।

**এখন `GET /api/trucks` response এবং MongoDB Compass-এর reservation record পাঠাও।** তারপর Rescue Execution-এ ledger release পরীক্ষা করব।

<!-- Original message ID: a23c0a09-e385-47e5-a08f-35b35970d852 -->

### 105. User prompt / input — 2026-12-19 18:40:22 BDT

{
  _id: ObjectId('6b26688bf2ca0a3e30c6acde'),
  shipmentId: ObjectId('6b25320736f7057035794fcc'),
  truckId: ObjectId('6b255c64dc70937acb8aae45'),
  createdAt: ISODate('2026-12-19T11:20:43.454Z'),
  reservedPallets: NumberInt('5'),
  truckNumber: 'TRK-RESCUE-001',
  updatedAt: ISODate('2026-12-19T11:20:43.454Z')
}

<!-- Original message ID: e20f598f-6853-49e8-929d-979c98aaa376 -->

### 106. ChatGPT response — 2026-12-19 18:40:26 BDT

তোমার পাঠানো record দেখে একটি বিষয় বুঝতে পেরেছি। এটি Reservation Ledger-এর আগের একটি record, নতুন test Shipment-এর নয়।

<badge color="success">Existing reservation found</badge>

### তুমি যে record পাঠিয়েছ

| Field | Value |
|---|---|
| Shipment ID | `6b25320736f7057035794fcc` |
| Truck | `TRK-RESCUE-001` |
| Reserved pallets | 5 |

এটি আগের `SHP-AUDIT-001` shipment-এর reservation।

### আমাদের নতুন test-এর প্রত্যাশিত record

| Field | Expected value |
|---|---|
| Shipment ID | `6b26790fa94dfe9779375026` |
| Truck ID | `6b2534d536f7057035794fd2` |
| Truck | `TRK-AUDIT-001` |
| Reserved pallets | 5 |

### এখন MongoDB Compass-এ এই filter দাও

`truckcapacityreservations` collection-এর Filter box-এ:

```javascript
{
  shipmentId: ObjectId("6b26790fa94dfe9779375026"),
  truckId: ObjectId("6b2534d536f7057035794fd2")
}
```

**তারপর আরও একটি কাজ করো:** Postman থেকে `GET /api/trucks` response পাঠাও।

এই দুটি result দেখলে নিশ্চিত হতে পারব নতুন allocation-এর সময় Truck capacity এবং Reservation Ledger একই সঙ্গে update হয়েছে কি না। এখনো Rescue Execution test করবে না।

<!-- Original message ID: 5bed89a0-bd7f-4a13-bb2e-6385501aaa1a -->

### 107. User prompt / input — 2026-12-19 18:41:37 BDT

{
  _id: ObjectId('6b2679cff2ca0a3e30c6ace1'),
  truckId: ObjectId('6b2534d536f7057035794fd2'),
  shipmentId: ObjectId('6b26790fa94dfe9779375026'),
  createdAt: ISODate('2026-12-19T12:34:23.377Z'),
  reservedPallets: NumberInt('5'),
  truckNumber: 'TRK-AUDIT-001',
  updatedAt: ISODate('2026-12-19T12:34:23.377Z')
}

<!-- Original message ID: 66e1ca09-6f9e-4a83-b4b2-558907c3bd72 -->

### 108. ChatGPT response — 2026-12-19 18:41:41 BDT

চমৎকার! নতুন Shipment-এর Reservation Ledger record সঠিকভাবে তৈরি হয়েছে। <badge color="success">Ledger creation verified</badge>

তোমার record-এর তথ্য আমাদের প্রত্যাশার সঙ্গে পুরোপুরি মিলেছে।

| Field | Verified value |
|---|---|
| Shipment ID | `6b26790fa94dfe9779375026` |
| Truck ID | `6b2534d536f7057035794fd2` |
| Truck | `TRK-AUDIT-001` |
| Reserved pallets | 5 |

### Step 5: Aggregate Truck Capacity যাচাই

এবার Postman-এ এই request পাঠাও:

**GET**

```http
/api/trucks/6b2534d536f7057035794fd2
```

প্রত্যাশিত ফলাফল:

| Field | Expected |
|---|---:|
| totalCapacity | 20 |
| availableCapacity | 15 |
| reservedCapacity | 5 |

এতে আমরা নিশ্চিত হতে পারব যে Shipment Ledger এবং Truck-এর aggregate capacity—দুটিই সঠিকভাবে update হয়েছে।

Response পাঠাও। এরপর Rescue Execution-এর shipment-owned capacity release পরীক্ষা করব।

<!-- Original message ID: e6ecc0a1-2bd9-4b48-9a7c-697ecd7bcb1d -->

### 109. User prompt / input — 2026-12-19 18:42:42 BDT

{
    "success": true,
    "message": "Truck retrieved successfully",
    "data": {
        "currentLocation": {
            "hubId": "DHAKA"
        },
        "_id": "6b2534d536f7057035794fd2",
        "truckNumber": "TRK-AUDIT-001",
        "totalCapacity": 20,
        "availableCapacity": 15,
        "reservedCapacity": 5,
        "temperatureRange": {
            "minCelsius": -30,
            "maxCelsius": -15
        },
        "currentTemperature": -20,
        "status": "AVAILABLE",
        "routeHubIds": [
            "DHAKA",
            "CHITTAGONG"
        ],
        "isActive": true,
        "createdAt": "2026-12-18T13:27:49.326Z",
        "updatedAt": "2026-12-19T12:34:23.210Z",
        "__v": 0
    }
}

<!-- Original message ID: 0fe87125-a7ae-4911-828c-d8ae618cffc7 -->

### 110. ChatGPT response — 2026-12-19 18:42:48 BDT

চমৎকার! এবার Truck-এর aggregate capacity এবং Reservation Ledger—দুটোই সঠিকভাবে মিলেছে। <badge color="success">Allocation + Ledger verified</badge>

### যাচাইয়ের ফলাফল

| Field | Database value | Result |
|---|---:|---|
| Total capacity | 20 | <badge color="success">PASS</badge> |
| Available capacity | 15 | <badge color="success">PASS</badge> |
| Reserved capacity | 5 | <badge color="success">PASS</badge> |
| Shipment-owned reservation | 5 | <badge color="success">PASS</badge> |

এখন সবচেয়ে গুরুত্বপূর্ণ পরীক্ষা: Rescue Execution করলে পুরোনো Truck-এর reservation release হবে এবং Replacement Truck-এর জন্য নতুন reservation তৈরি হবে কি না।

## Step 6: নতুন Emergency তৈরি করো

**POST**

```http
/api/emergencies
```

Body → raw → JSON:

```json
{
  "shipmentId": "6b26790fa94dfe9779375026",
  "affectedTrucks": [
    {
      "truckId": "6b2534d536f7057035794fd2",
      "palletCount": 5
    }
  ],
  "reason": "TRUCK_BREAKDOWN",
  "severity": "HIGH",
  "description": "Reservation ledger ownership integration test",
  "reportedBy": "DISPATCHER-TEST"
}
```

এটি তোমার local test database-এ চালাবে।

Emergency তৈরি হলে response পাঠাও। তারপর নতুন Rescue Plan তৈরি করে ধাপে ধাপে execution test করব।

**এখনো physical transfer confirmation দেবে না।**

<!-- Original message ID: b9544379-0388-4ba2-89dc-cf31a0393c13 -->

### 111. User prompt / input — 2026-12-19 18:44:10 BDT

{
    "success": true,
    "message": "Emergency reported successfully",
    "data": {
        "shipmentId": "6b26790fa94dfe9779375026",
        "affectedTrucks": [
            {
                "truckId": "6b2534d536f7057035794fd2",
                "truckNumber": "TRK-AUDIT-001",
                "palletCount": 5
            }
        ],
        "reason": "TRUCK_BREAKDOWN",
        "severity": "HIGH",
        "status": "REPORTED",
        "description": "Reservation ledger ownership integration test",
        "reportedBy": "DISPATCHER-TEST",
        "resolvedAt": null,
        "resolutionNotes": null,
        "physicalTransferConfirmedAt": null,
        "physicalTransferConfirmedBy": null,
        "physicalTransferReference": null,
        "physicalTransferNotes": null,
        "_id": "6b267c10a94dfe9779375029",
        "createdAt": "2026-12-19T12:44:00.169Z",
        "updatedAt": "2026-12-19T12:44:00.169Z"
    }
}

<!-- Original message ID: d26d882c-a636-4bd4-b911-995008942007 -->

### 112. ChatGPT response — 2026-12-19 18:44:14 BDT

নতুন Emergency সফলভাবে তৈরি হয়েছে। <badge color="success">REPORTED</badge>

Test details:

- Emergency ID: `6b267c10a94dfe9779375029`
- Shipment ID: `6b26790fa94dfe9779375026`
- Affected truck: `TRK-AUDIT-001`
- Affected pallets: 5

### Step 7: নতুন Rescue Plan generate করো

**Method:** `POST`

```http
/api/rescue/generate
```

**Body → raw → JSON:**

```json
{
  "emergencyId": "6b267c10a94dfe9779375029"
}
```

Planner এবার ordered route এবং replacement truck-এর বর্তমান available capacity যাচাই করবে।

Response পাঠাও। তারপর Rescue Plan approve করব।

**এখনো Execute বা physical transfer confirmation করবে না।**

<!-- Original message ID: 0019fd7a-913f-4a5a-bfd9-61959f781678 -->

### 113. User prompt / input — 2026-12-19 18:45:16 BDT

{
    "success": true,
    "message": "A complete rescue recommendation was generated",
    "data": {
        "emergencyId": "6b267c10a94dfe9779375029",
        "shipmentId": "6b26790fa94dfe9779375026",
        "status": "PROPOSED",
        "affectedTrucks": [
            {
                "truckId": "6b2534d536f7057035794fd2",
                "truckNumber": "TRK-AUDIT-001",
                "palletCount": 5
            }
        ],
        "requiredPallets": 5,
        "allocatedPallets": 5,
        "unallocatedPallets": 0,
        "assignments": [
            {
                "truckId": "6b255c64dc70937acb8aae45",
                "truckNumber": "TRK-RESCUE-001",
                "palletCount": 5,
                "score": 100,
                "compatibility": {
                    "temperatureCompatible": true,
                    "routeCompatible": true,
                    "capacityAvailable": 5
                },
                "reasons": [
                    "Truck temperature range supports cargo requirements",
                    "Current truck temperature is within cargo requirements",
                    "Truck route visits shipment origin before destination",
                    "Truck has not passed the shipment origin",
                    "Available capacity: 5 pallets",
                    "Current hub: DHAKA"
                ]
            }
        ],
        "plannerVersion": "1.0.0",
        "generatedAt": "2026-12-19T12:45:04.122Z",
        "approvedBy": null,
        "approvedAt": null,
        "rejectedBy": null,
        "rejectedAt": null,
        "rejectionReason": null,
        "executedAt": null,
        "executionNotes": null,
        "_id": "6b267c50a94dfe977937502b",
        "createdAt": "2026-12-19T12:45:04.154Z",
        "updatedAt": "2026-12-19T12:45:04.154Z",
        "__v": 0
    }
}

<!-- Original message ID: 1a6e85f2-efdd-4ea3-b98b-83b3dfa5684f -->

### 114. ChatGPT response — 2026-12-19 18:45:18 BDT

নতুন Rescue Plan সফলভাবে generate হয়েছে। <badge color="success">PROPOSED</badge>

এবারের recommendation-এর তথ্য:

| বিষয় | Value |
|---|---|
| Rescue Plan ID | `6b267c50a94dfe977937502b` |
| Required pallets | 5 |
| Allocated pallets | 5 |
| Unallocated pallets | 0 |
| Replacement truck | TRK-RESCUE-001 |
| Replacement capacity available | 5 |
| Compatibility score | 100 |

Route ও temperature compatibility-ও সফলভাবে যাচাই হয়েছে।

### Step 8: Rescue Plan approve করো

**Method:** `PATCH`

```http
/api/rescue/6b267c50a94dfe977937502b/approve
```

**Body → raw → JSON:**

```json
{
  "approvedBy": "DISPATCHER-TEST"
}
```

Approval response পাঠাও। এরপর execution করে পরীক্ষা করব:

- `TRK-AUDIT-001`-এর ৫ pallets reservation release হয়েছে কি না।
- `TRK-RESCUE-001`-এর ৫ pallets নতুন reservation হয়েছে কি না।
- অন্য Shipment-এর reservation অপরিবর্তিত আছে কি না।

এখনো physical transfer confirmation দেবে না।

<!-- Original message ID: 64dd0817-7972-4773-98f9-12ec53d31de8 -->

### 115. User prompt / input — 2026-12-19 18:46:29 BDT

{
    "success": true,
    "message": "Rescue plan approved successfully",
    "data": {
        "_id": "6b267c50a94dfe977937502b",
        "emergencyId": "6b267c10a94dfe9779375029",
        "shipmentId": "6b26790fa94dfe9779375026",
        "status": "APPROVED",
        "affectedTrucks": [
            {
                "truckId": "6b2534d536f7057035794fd2",
                "truckNumber": "TRK-AUDIT-001",
                "palletCount": 5
            }
        ],
        "requiredPallets": 5,
        "allocatedPallets": 5,
        "unallocatedPallets": 0,
        "assignments": [
            {
                "truckId": "6b255c64dc70937acb8aae45",
                "truckNumber": "TRK-RESCUE-001",
                "palletCount": 5,
                "score": 100,
                "compatibility": {
                    "temperatureCompatible": true,
                    "routeCompatible": true,
                    "capacityAvailable": 5
                },
                "reasons": [
                    "Truck temperature range supports cargo requirements",
                    "Current truck temperature is within cargo requirements",
                    "Truck route visits shipment origin before destination",
                    "Truck has not passed the shipment origin",
                    "Available capacity: 5 pallets",
                    "Current hub: DHAKA"
                ]
            }
        ],
        "plannerVersion": "1.0.0",
        "generatedAt": "2026-12-19T12:45:04.122Z",
        "approvedBy": "DISPATCHER-TEST",
        "approvedAt": "2026-12-19T12:46:15.377Z",
        "rejectedBy": null,
        "rejectedAt": null,
        "rejectionReason": null,
        "executedAt": null,
        "executionNotes": null,
        "createdAt": "2026-12-19T12:45:04.154Z",
        "updatedAt": "2026-12-19T12:46:15.408Z",
        "__v": 0
    }
}

<!-- Original message ID: 61a492f0-34f9-450d-b869-c51ee72fa3dc -->

### 116. ChatGPT response — 2026-12-19 18:46:37 BDT

Rescue Plan সফলভাবে approve হয়েছে। <badge color="success">APPROVED</badge>

এবার Reservation Ledger-এর সবচেয়ে গুরুত্বপূর্ণ পরীক্ষা চালাব।

### Step 9: Rescue Plan execute করো

**Method:** `POST`

```http
/api/rescue/6b267c50a94dfe977937502b/execute
```

**Body → raw → JSON:**

```json
{
  "executedBy": "DISPATCHER-TEST"
}
```

এটি তোমার local test database-এ চালাও। নতুন implementation অনুযায়ী একই transaction-এ:

- `TRK-AUDIT-001` থেকে এই Shipment-এর ৫ pallets reservation release হবে।
- `TRK-RESCUE-001`-এ এই Shipment-এর জন্য ৫ pallets নতুন reservation তৈরি হবে।
- Shipment allocation update হবে।
- Audit log তৈরি হবে।

কোনো একটি operation ব্যর্থ হলে পুরো transaction rollback হওয়ার কথা।

### Step 10: Response পাঠাও

Execution সফল হলে পরবর্তী ধাপে MongoDB Compass-এ এই Shipment-এর দুটি ledger record যাচাই করব:

| Truck | Expected reserved pallets |
|---|---:|
| TRK-AUDIT-001 | 0 |
| TRK-RESCUE-001 | 5 |

**এখন `confirm-transfer` request পাঠাবে না।** বাস্তবে cargo transfer নিশ্চিত না হওয়া পর্যন্ত emergency resolve করা যাবে না।

<!-- Original message ID: c8597e79-636d-48c2-827e-e32d2ca3a4c1 -->

### 117. User prompt / input — 2026-12-19 18:47:42 BDT

{
    "success": true,
    "message": "Rescue plan executed successfully. Physical cargo transfer confirmation is pending.",
    "data": {
        "rescuePlan": {
            "_id": "6b267c50a94dfe977937502b",
            "emergencyId": "6b267c10a94dfe9779375029",
            "shipmentId": "6b26790fa94dfe9779375026",
            "status": "EXECUTED",
            "affectedTrucks": [
                {
                    "truckId": "6b2534d536f7057035794fd2",
                    "truckNumber": "TRK-AUDIT-001",
                    "palletCount": 5
                }
            ],
            "requiredPallets": 5,
            "allocatedPallets": 5,
            "unallocatedPallets": 0,
            "assignments": [
                {
                    "truckId": "6b255c64dc70937acb8aae45",
                    "truckNumber": "TRK-RESCUE-001",
                    "palletCount": 5,
                    "score": 100,
                    "compatibility": {
                        "temperatureCompatible": true,
                        "routeCompatible": true,
                        "capacityAvailable": 5
                    },
                    "reasons": [
                        "Truck temperature range supports cargo requirements",
                        "Current truck temperature is within cargo requirements",
                        "Truck route visits shipment origin before destination",
                        "Truck has not passed the shipment origin",
                        "Available capacity: 5 pallets",
                        "Current hub: DHAKA"
                    ]
                }
            ],
            "plannerVersion": "1.0.0",
            "generatedAt": "2026-12-19T12:45:04.122Z",
            "approvedBy": "DISPATCHER-TEST",
            "approvedAt": "2026-12-19T12:46:15.377Z",
            "rejectedBy": null,
            "rejectedAt": null,
            "rejectionReason": null,
            "executedAt": "2026-12-19T12:47:27.847Z",
            "executionNotes": "Database allocation reassignment executed by DISPATCHER-TEST. Physical cargo transfer confirmation is pending.",
            "createdAt": "2026-12-19T12:45:04.154Z",
            "updatedAt": "2026-12-19T12:47:27.872Z",
            "__v": 0
        },
        "shipment": {
            "_id": "6b26790fa94dfe9779375026",
            "shipmentNumber": "SHP-LEDGER-TEST-001",
            "customerName": "Reservation Ledger Test",
            "cargoType": "Frozen Food",
            "palletCount": 5,
            "allocatedPallets": 5,
            "requiredTemperatureRange": {
                "minCelsius": -25,
                "maxCelsius": -15
            },
            "originHubId": "DHAKA",
            "destinationHubId": "CHITTAGONG",
            "priority": "HIGH",
            "status": "DISRUPTED",
