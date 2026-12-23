<!-- Original message ID: 7e90815e-1c3f-43db-ae1e-97d7e4dc7e74 -->

### 52. User prompt / input — 2026-12-19 14:20:59 BDT

import { createHash } from "crypto";
import { ClientSession } from "mongoose";

import Idempotency from "./idempotency.model";
import { IdempotencyStatus } from "./idempotency.interface";

interface ICreateIdempotencyPayload {
  key: string;
  scope: string;
  resourceId: string;
  requestHash: string;
}

interface ICompleteIdempotencyPayload {
  key: string;
  scope: string;
  responseStatus: number;
  responseBody: Record<string, unknown>;
}

class IdempotencyService {
  // Generate SHA-256 request hash
  generateRequestHash(payload: unknown): string {
    const requestData = JSON.stringify(payload);

    return createHash("sha256")
      .update(requestData)
      .digest("hex");
  }

  // Find existing idempotency record
  async findByKey(
    key: string,
    scope: string,
    session?: ClientSession
  ) {
    const query = Idempotency.findOne({
      key,
      scope,
      expiresAt: { $gt: new Date() },
    });

    if (session) {
      query.session(session);
    }

    return query;
  }

  // Create a new processing record
  async createProcessingRecord(
    payload: ICreateIdempotencyPayload,
    session?: ClientSession
  ) {
    const record = {
      key: payload.key,
      scope: payload.scope,
      resourceId: payload.resourceId,
      requestHash: payload.requestHash,
      status: IdempotencyStatus.PROCESSING,
      expiresAt: new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ),
    };

    const [createdRecord] = await Idempotency.create(
      [record],
      session ? { session } : {}
    );

    return createdRecord;
  }

  // Mark request as completed and save response
  async completeRequest(
    payload: ICompleteIdempotencyPayload,
    session?: ClientSession
  ) {
    const query = Idempotency.findOneAndUpdate(
      {
        key: payload.key,
        scope: payload.scope,
        status: IdempotencyStatus.PROCESSING,
      },
      {
        $set: {
          status: IdempotencyStatus.COMPLETED,
          responseStatus: payload.responseStatus,
          responseBody: payload.responseBody,
        },
      },
      {
        new: true,
        runValidators: true,
        ...(session ? { session } : {}),
      }
    );

    const updatedRecord = await query;

    if (!updatedRecord) {
      throw new Error(
        "Idempotency record not found or already completed"
      );
    }

    return updatedRecord;
  }
}

export default new IdempotencyService();


import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import { RescuePlanStatus } from "./rescue.interface";
import { EmergencyStatus } from "../emergencies/emergency.interface";
import { ShipmentStatus } from "../shipments/shipment.interface";
import { TruckStatus } from "../trucks/truck.interface";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class RescueExecutionService {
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

      // withTransaction provides transaction retry handling
      await session.withTransaction(async () => {
        // 2. Atomically claim the approved rescue plan.
        // Only one execution can transition APPROVED -> EXECUTED.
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
            new: true,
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

        const isValidPalletCount = (value: number): boolean =>
          Number.isSafeInteger(value) && value > 0;

        const affectedTruckIds = new Set<string>();
        const assignmentTruckIds = new Set<string>();

        let affectedPallets = 0;
        let assignedPallets = 0;

        for (const affected of rescuePlan.affectedTrucks) {
          const truckId = affected.truckId.toString();

          if (
            !isValidPalletCount(affected.palletCount) ||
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

        for (const assignment of rescuePlan.assignments) {
          const truckId = assignment.truckId.toString();

          if (
            !isValidPalletCount(assignment.palletCount) ||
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

        if (
          !isValidPalletCount(rescuePlan.requiredPallets) ||
          !isValidPalletCount(rescuePlan.allocatedPallets) ||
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
          !isValidPalletCount(shipment.palletCount) ||
          !isValidPalletCount(shipment.allocatedPallets) ||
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
              !isValidPalletCount(allocation.palletCount) ||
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

        // 7. Validate emergency affected trucks.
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
            currentAllocation.truckNumber !== affected.truckNumber
          ) {
            throw new AppError(
              `Shipment allocation changed: ${affected.truckNumber}`,
              409
            );
          }
        }

        // 8. Recheck and reserve replacement truck capacity atomically.
        for (const assignment of rescuePlan.assignments) {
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

              routeHubIds: {
                $all: [
                  shipment.originHubId,
                  shipment.destinationHubId,
                ],
              },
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
              `Replacement truck is no longer eligible: ${assignment.truckNumber}`,
              409
            );
          }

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
              },
            },
            session
          );
        }

        // 9. Release affected truck capacity atomically.
        for (const affected of rescuePlan.affectedTrucks) {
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
              `Unable to release affected truck capacity: ${affected.truckNumber}`,
              409
            );
          }

          await AuditLogService.createAuditLog(
            {
              action: AuditAction.TRUCK_CAPACITY_RELEASED,
              resourceType: "TRUCK",
              resourceId: affected.truckId.toString(),
              actor,
              description:
                "Affected truck capacity released during rescue execution",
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

        // 10. Rebuild shipment allocations.
        const updatedAllocations = shipment.allocations.map(
          (allocation) => ({
            truckId: allocation.truckId,
            truckNumber: allocation.truckNumber,
            palletCount: allocation.palletCount,
          })
        );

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

        // Add replacement allocations.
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

        // 11. Verify final allocation invariants.
        const finalAllocatedPallets = updatedAllocations.reduce(
          (total, allocation) => {
            if (!isValidPalletCount(allocation.palletCount)) {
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

        // Keep shipment DISRUPTED until physical transfer is confirmed.
        await shipment.save({ session });

        // 12. Keep emergency ACTION_REQUIRED.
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

        // 13. Shipment reassignment audit.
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

        // 14. Rescue execution audit.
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
    } catch (error) {
      throw error;
    } finally {
      await session.endSession();
    }
  }
}

export default new RescueExecutionService();
ei dui file update korte hobe na??

<!-- Original message ID: 5a952b1d-8d2d-4e3e-b822-ddaac6bfe798 -->

### 53. ChatGPT response — 2026-12-19 14:21:05 BDT

হ্যাঁ, ঠিক ধরেছ! তোমার পাঠানো **এই দুটি ফাইলই এখনো update করা হয়নি**। দুটিতেই deprecated `new: true` আছে।

শুধু নিচের পরিবর্তনগুলো করলেই হবে।

### 1. `idempotency.service.ts`

**Path:** `src/modules/idempotency/idempotency.service.ts`

আগের অংশ:

```ts
{
  new: true,
  runValidators: true,
  ...(session ? { session } : {}),
}
```

এটি পরিবর্তন করে লেখো:

```ts
{
  returnDocument: "after",
  runValidators: true,
  ...(session ? { session } : {}),
}
```

### 2. `rescue-execution.service.ts`

**Path:** `src/modules/rescue/rescue-execution.service.ts`

আগের অংশ:

```ts
{
  new: true,
  session,
  runValidators: true,
}
```

এটি পরিবর্তন করে লেখো:

```ts
{
  returnDocument: "after",
  session,
  runValidators: true,
}
```

### এরপর যা করবে

দুটি ফাইল Save করো (`Ctrl + S`)।

তারপর VS Code-এ `Ctrl + Shift + F` চাপ দিয়ে আবার search করো:

```ts
new: true
```

অন্য কোনো Mongoose update query-তে থাকলে সেটিও পরীক্ষা করতে হবে।

**এই দুটি পরিবর্তন শেষ হলে `done` বলো।** তারপর TypeScript check ও build চালাব।

<!-- Original message ID: 6e4bb21a-8efa-4832-8bc5-c5d73f75bcd2 -->

### 54. User prompt / input — 2026-12-19 14:24:19 BDT

done

<!-- Original message ID: d743eaff-5b46-494d-8165-50c25cd25341 -->

### 55. ChatGPT response — 2026-12-19 14:24:20 BDT

ভালো! এখন Mongoose deprecation warning ঠিক হয়েছে কি না এবং TypeScript compile হচ্ছে কি না যাচাই করব।

### Step 1: বাকি `new: true` search করো

VS Code-এ `Ctrl + Shift + F` চাপো।

Search:

```ts
new: true
```

Mongoose-এর `findOneAndUpdate()` বা `findOneAndReplace()` options-এ আর যেন `new: true` না থাকে।

### Step 2: TypeScript check

`apps/api` terminal-এ চালাও:

```bash
npx tsc --noEmit
```

### Step 3: Production build

```bash
npm run build
```

<badge color="success">Expected</badge> দুইটি command-ই error ছাড়া complete হবে।

**এই তিনটি ধাপের ফলাফল পাঠাও।** তারপর আমরা capacity reservation ownership এবং route-order validation ঠিক করব।

<!-- Original message ID: 08796b6c-3253-4dc5-b073-2219b9677e0f -->

### 56. User prompt / input — 2026-12-19 14:34:17 BDT

error nai...next step ki

<!-- Original message ID: 2bbbbda4-1f5a-4094-a50c-49bbc013e775 -->

### 57. ChatGPT response — 2026-12-19 14:34:24 BDT

চমৎকার! TypeScript check এবং production build—দুটোতেই error নেই। এখন পরবর্তী correctness improvements শুরু করি।

আমাদের আরও দুটি গুরুত্বপূর্ণ বিষয় ঠিক করতে হবে।

1. **Route-order validation:** Truck-এর route-এ শুধু Dhaka ও Chittagong থাকলেই হবে না; origin থেকে destination-এর সঠিক ক্রমও থাকতে হবে।
2. **Capacity ownership:** একটি truck একাধিক shipment বহন করলে, একটি emergency resolve করার সময় যেন অন্য shipment-এর reserved capacity release না হয়।

### Step 1: Route-order validation

প্রথমে এই ফাইলটি পাঠাও:

```text
apps/api/src/modules/rescue/rescue-planner.service.ts
```

সম্পূর্ণ code পাঠাবে।

আমি Planner এবং Execution—দুই জায়গাতেই route order যাচাইয়ের ব্যবস্থা করব। এরপর capacity ownership-এর জন্য reservation tracking design করব, যাতে বর্তমান allocation system নষ্ট না হয়।

চলো, একবারে একটি improvement সম্পূর্ণ করি।

<!-- Original message ID: c1c9f1f1-fa8f-47c1-aa83-4d93e630f010 -->

### 58. User prompt / input — 2026-12-19 14:35:16 BDT

import mongoose from "mongoose";

import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import { EmergencyStatus } from "../emergencies/emergency.interface";
import { ShipmentStatus } from "../shipments/shipment.interface";
import { TruckStatus } from "../trucks/truck.interface";

import AppError from "../../utils/AppError";

import {
  IRescueAffectedTruck,
  IRescueAssignment,
} from "./rescue.interface";

interface ITruckCandidate {
  truckId: mongoose.Types.ObjectId;
  truckNumber: string;
  availableCapacity: number;
  score: number;
  currentHubId: string;
}

class RescuePlannerService {
  private readonly plannerVersion = "1.0.0";

  // Check whether truck temperature range supports cargo requirements
  private isTemperatureCompatible(
    truckMin: number,
    truckMax: number,
    currentTemperature: number,
    cargoMin: number,
    cargoMax: number
  ): boolean {
    const rangeCompatible =
      truckMin <= cargoMin && truckMax >= cargoMax;

    const currentTemperatureCompatible =
      currentTemperature >= cargoMin &&
      currentTemperature <= cargoMax;

    return rangeCompatible && currentTemperatureCompatible;
  }

  // Check whether truck route covers shipment route
  private isRouteCompatible(
    routeHubIds: string[],
    originHubId: string,
    destinationHubId: string
  ): boolean {
    return (
      routeHubIds.includes(originHubId) &&
      routeHubIds.includes(destinationHubId)
    );
  }

  // Calculate deterministic compatibility score
  private calculateScore(
    availableCapacity: number,
    requiredPallets: number,
    currentHubId: string,
    originHubId: string
  ): number {
    const capacityScore =
      Math.min(availableCapacity / requiredPallets, 1) * 80;

    const locationScore =
      currentHubId === originHubId ? 20 : 10;

    return Math.round(capacityScore + locationScore);
  }

  // Generate rescue recommendation
  async generateRescueRecommendation(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    // Find emergency
    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    if (
      emergency.status === EmergencyStatus.RESOLVED ||
      emergency.status === EmergencyStatus.CANCELLED
    ) {
      throw new AppError(
        "Cannot generate rescue plan for a resolved or cancelled emergency",
        400
      );
    }

    if (!emergency.affectedTrucks.length) {
      throw new AppError(
        "Emergency has no affected trucks",
        400
      );
    }

    // Find shipment
    const shipment = await Shipment.findById(emergency.shipmentId);

    if (!shipment) {
      throw new AppError("Shipment not found", 404);
    }

    if (
      shipment.status !== ShipmentStatus.DISRUPTED
    ) {
      throw new AppError(
        "Shipment must be DISRUPTED before rescue planning",
        400
      );
    }

    // Validate affected trucks against current shipment allocations
    const affectedTrucks: IRescueAffectedTruck[] =
      emergency.affectedTrucks.map((affectedTruck) => {
        const allocation = shipment.allocations.find(
          (item) =>
            item.truckId.toString() ===
            affectedTruck.truckId.toString()
        );

        if (!allocation) {
          throw new AppError(
            `Affected truck ${affectedTruck.truckNumber} is not allocated to this shipment`,
            400
          );
        }

        if (affectedTruck.palletCount > allocation.palletCount) {
          throw new AppError(
            `Affected pallet count exceeds allocation for ${allocation.truckNumber}`,
            400
          );
        }

        return {
          truckId: allocation.truckId,
          truckNumber: allocation.truckNumber,
          palletCount: affectedTruck.palletCount,
        };
      });

    const requiredPallets = affectedTrucks.reduce(
      (total, truck) => total + truck.palletCount,
      0
    );

    if (
      !Number.isSafeInteger(requiredPallets) ||
      requiredPallets <= 0
    ) {
      throw new AppError(
        "Invalid total affected pallet count",
        400
      );
    }

    // Exclude affected trucks from replacement candidates
    const affectedTruckIds = affectedTrucks.map(
      (truck) => truck.truckId
    );

    // Find active trucks with spare capacity
    const availableTrucks = await Truck.find({
      _id: { $nin: affectedTruckIds },
      isActive: true,
      status: {
        $in: [
          TruckStatus.AVAILABLE,
          TruckStatus.IN_TRANSIT,
        ],
      },
      availableCapacity: { $gt: 0 },
    });

    const candidates: ITruckCandidate[] = [];

    for (const truck of availableTrucks) {
      const temperatureCompatible =
        this.isTemperatureCompatible(
          truck.temperatureRange.minCelsius,
          truck.temperatureRange.maxCelsius,
          truck.currentTemperature,
          shipment.requiredTemperatureRange.minCelsius,
          shipment.requiredTemperatureRange.maxCelsius
        );

      if (!temperatureCompatible) {
        continue;
      }

      const routeCompatible =
        this.isRouteCompatible(
          truck.routeHubIds,
          shipment.originHubId,
          shipment.destinationHubId
        );

      if (!routeCompatible) {
        continue;
      }

      const score = this.calculateScore(
        truck.availableCapacity,
        requiredPallets,
        truck.currentLocation.hubId,
        shipment.originHubId
      );

      candidates.push({
        truckId: truck._id,
        truckNumber: truck.truckNumber,
        availableCapacity: truck.availableCapacity,
        score,
        currentHubId: truck.currentLocation.hubId,
      });
    }

    // Highest score first; use capacity as tie-breaker
    candidates.sort(
      (a, b) =>
        b.score - a.score ||
        b.availableCapacity - a.availableCapacity ||
        a.truckNumber.localeCompare(b.truckNumber)
    );

    // Build split allocation recommendation
    let remainingPallets = requiredPallets;

    const assignments: IRescueAssignment[] = [];

    for (const candidate of candidates) {
      if (remainingPallets <= 0) {
        break;
      }

      const palletCount = Math.min(
        candidate.availableCapacity,
        remainingPallets
      );

      assignments.push({
        truckId: candidate.truckId,
        truckNumber: candidate.truckNumber,
        palletCount,
        score: candidate.score,
        compatibility: {
          temperatureCompatible: true,
          routeCompatible: true,
          capacityAvailable: candidate.availableCapacity,
        },
        reasons: [
          "Truck temperature range supports cargo requirements",
          "Current truck temperature is within cargo requirements",
          "Truck route covers shipment origin and destination",
          `Available capacity: ${candidate.availableCapacity} pallets`,
          `Current hub: ${candidate.currentHubId}`,
        ],
      });

      remainingPallets -= palletCount;
    }

    const allocatedPallets =
      requiredPallets - remainingPallets;

    return {
      emergencyId: emergency._id,
      shipmentId: shipment._id,

      status:
        remainingPallets === 0 ? "PROPOSED" : "FAILED",

      affectedTrucks,

      requiredPallets,
      allocatedPallets,
      unallocatedPallets: remainingPallets,

      assignments,

      plannerVersion: this.plannerVersion,
      generatedAt: new Date(),

      message:
        remainingPallets === 0
          ? "A complete rescue recommendation was generated"
          : "No complete rescue allocation is available. Some pallets remain unallocated.",
    };
  }
}

export default new RescuePlannerService();

<!-- Original message ID: 3399f4fd-84d9-401f-8883-b1e6c4106442 -->

### 59. ChatGPT response — 2026-12-19 14:35:28 BDT

তোমার `rescue-planner.service.ts` দেখে দুটি গুরুত্বপূর্ণ বিষয় পেয়েছি।

1. আগে শুধু Origin এবং Destination route-এ থাকলেই compatible ধরা হচ্ছিল। এখন তাদের **সঠিক ক্রমে** থাকতে হবে।
2. Planner আগে `IN_TRANSIT` truck-ও নির্বাচন করছিল, কিন্তু Execution Service শুধু `AVAILABLE` truck reserve করে। তাই দুই জায়গায় একই eligibility rule রাখতে হবে।

এখন Planner-টি সম্পূর্ণ update করছি।

## Step 1: `rescue-planner.service.ts` সম্পূর্ণ replace করো

**Path:**

```text
apps/api/src/modules/rescue/rescue-planner.service.ts
```

আগের সব code মুছে নিচের code paste করো।

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import { EmergencyStatus } from "../emergencies/emergency.interface";
import { ShipmentStatus } from "../shipments/shipment.interface";
import { TruckStatus } from "../trucks/truck.interface";

import AppError from "../../utils/AppError";

import {
  IRescueAffectedTruck,
  IRescueAssignment,
} from "./rescue.interface";

interface ITruckCandidate {
  truckId: mongoose.Types.ObjectId;
  truckNumber: string;
  availableCapacity: number;
  score: number;
  currentHubId: string;
}

class RescuePlannerService {
  private readonly plannerVersion = "1.0.0";

  // Check whether truck temperature range supports cargo requirements
  private isTemperatureCompatible(
    truckMin: number,
    truckMax: number,
    currentTemperature: number,
    cargoMin: number,
    cargoMax: number
  ): boolean {
    const rangeCompatible =
      truckMin <= cargoMin && truckMax >= cargoMax;

    const currentTemperatureCompatible =
      currentTemperature >= cargoMin &&
      currentTemperature <= cargoMax;

    return rangeCompatible && currentTemperatureCompatible;
  }

  // Validate ordered truck route and current truck position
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

    // Find the current truck position in its route
    const currentIndex = routeHubIds.indexOf(currentHubId);

    if (currentIndex === -1) {
      return false;
    }

    // Find the next origin occurrence from the current position
    const originIndex = routeHubIds.indexOf(
      originHubId,
      currentIndex
    );

    if (originIndex === -1) {
      return false;
    }

    // Destination must occur after the shipment origin
    const destinationIndex = routeHubIds.indexOf(
      destinationHubId,
      originIndex + 1
    );

    if (destinationIndex === -1) {
      return false;
    }

    // Truck must not have already passed the shipment origin
    return (
      currentIndex <= originIndex &&
      originIndex < destinationIndex
    );
  }

  // Calculate deterministic compatibility score
  private calculateScore(
    availableCapacity: number,
    requiredPallets: number,
    currentHubId: string,
    originHubId: string
  ): number {
    const capacityScore =
      Math.min(availableCapacity / requiredPallets, 1) * 80;

    const locationScore =
      currentHubId === originHubId ? 20 : 10;

    return Math.round(capacityScore + locationScore);
  }

  // Generate rescue recommendation
  async generateRescueRecommendation(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    // 1. Find emergency
    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    if (
      emergency.status === EmergencyStatus.RESOLVED ||
      emergency.status === EmergencyStatus.CANCELLED
    ) {
      throw new AppError(
        "Cannot generate rescue plan for a resolved or cancelled emergency",
        400
      );
    }

    if (!emergency.affectedTrucks.length) {
      throw new AppError(
        "Emergency has no affected trucks",
        400
      );
    }

    // 2. Find shipment
    const shipment = await Shipment.findById(emergency.shipmentId);

    if (!shipment) {
      throw new AppError("Shipment not found", 404);
    }

    if (shipment.status !== ShipmentStatus.DISRUPTED) {
      throw new AppError(
        "Shipment must be DISRUPTED before rescue planning",
        400
      );
    }

    // 3. Validate affected trucks against current shipment allocations
    const affectedTrucks: IRescueAffectedTruck[] =
      emergency.affectedTrucks.map((affectedTruck) => {
        const allocation = shipment.allocations.find(
          (item) =>
            item.truckId.toString() ===
            affectedTruck.truckId.toString()
        );

        if (!allocation) {
          throw new AppError(
            `Affected truck ${affectedTruck.truckNumber} is not allocated to this shipment`,
            400
          );
        }

        if (affectedTruck.palletCount > allocation.palletCount) {
          throw new AppError(
            `Affected pallet count exceeds allocation for ${allocation.truckNumber}`,
            400
          );
        }

        return {
          truckId: allocation.truckId,
          truckNumber: allocation.truckNumber,
          palletCount: affectedTruck.palletCount,
        };
      });

    // 4. Calculate required pallets
    const requiredPallets = affectedTrucks.reduce(
      (total, truck) => total + truck.palletCount,
      0
    );

    if (
      !Number.isSafeInteger(requiredPallets) ||
      requiredPallets <= 0
    ) {
      throw new AppError(
        "Invalid total affected pallet count",
        400
      );
    }

    // 5. Exclude affected trucks from replacement candidates
    const affectedTruckIds = affectedTrucks.map(
      (truck) => truck.truckId
    );

    // 6. Find active AVAILABLE trucks with spare capacity
    // IN_TRANSIT trucks are excluded because execution requires AVAILABLE.
    const availableTrucks = await Truck.find({
      _id: { $nin: affectedTruckIds },
      isActive: true,
      status: TruckStatus.AVAILABLE,
      availableCapacity: { $gt: 0 },
    });

    const candidates: ITruckCandidate[] = [];

    // 7. Validate every replacement candidate
    for (const truck of availableTrucks) {
      const temperatureCompatible =
        this.isTemperatureCompatible(
          truck.temperatureRange.minCelsius,
          truck.temperatureRange.maxCelsius,
          truck.currentTemperature,
          shipment.requiredTemperatureRange.minCelsius,
          shipment.requiredTemperatureRange.maxCelsius
        );

      if (!temperatureCompatible) {
        continue;
      }

      const currentHubId = truck.currentLocation.hubId;

      const routeCompatible =
        this.isRouteCompatible(
          truck.routeHubIds,
          currentHubId,
          shipment.originHubId,
          shipment.destinationHubId
        );

      if (!routeCompatible) {
        continue;
      }

      const score = this.calculateScore(
        truck.availableCapacity,
        requiredPallets,
        currentHubId,
        shipment.originHubId
      );

      candidates.push({
        truckId: truck._id,
        truckNumber: truck.truckNumber,
        availableCapacity: truck.availableCapacity,
        score,
        currentHubId,
      });
    }

    // 8. Sort candidates by score, capacity and truck number
    candidates.sort(
      (a, b) =>
        b.score - a.score ||
        b.availableCapacity - a.availableCapacity ||
        a.truckNumber.localeCompare(b.truckNumber)
    );

    // 9. Build split allocation recommendation
    let remainingPallets = requiredPallets;

    const assignments: IRescueAssignment[] = [];

    for (const candidate of candidates) {
      if (remainingPallets <= 0) {
        break;
      }

      const palletCount = Math.min(
        candidate.availableCapacity,
        remainingPallets
      );

      assignments.push({
        truckId: candidate.truckId,
        truckNumber: candidate.truckNumber,
        palletCount,
        score: candidate.score,
        compatibility: {
          temperatureCompatible: true,
          routeCompatible: true,
          capacityAvailable: candidate.availableCapacity,
        },
        reasons: [
          "Truck temperature range supports cargo requirements",
          "Current truck temperature is within cargo requirements",
          "Truck route visits shipment origin before destination",
          "Truck has not passed the shipment origin",
          `Available capacity: ${candidate.availableCapacity} pallets`,
          `Current hub: ${candidate.currentHubId}`,
        ],
      });

      remainingPallets -= palletCount;
    }

    // 10. Calculate allocation totals
    const allocatedPallets =
      requiredPallets - remainingPallets;

    return {
      emergencyId: emergency._id,
      shipmentId: shipment._id,

      status:
        remainingPallets === 0 ? "PROPOSED" : "FAILED",

      affectedTrucks,

      requiredPallets,
      allocatedPallets,
      unallocatedPallets: remainingPallets,

      assignments,

      plannerVersion: this.plannerVersion,
      generatedAt: new Date(),

      message:
        remainingPallets === 0
          ? "A complete rescue recommendation was generated"
          : "No complete rescue allocation is available. Some pallets remain unallocated.",
    };
  }
}

export default new RescuePlannerService();
</CodeBlock>

## Step 2: কী কী পরিবর্তন হলো?

| Validation | আগের অবস্থা | নতুন অবস্থা |
|---|---|---|
| Origin এবং Destination | যেকোনো ক্রম | সঠিক ক্রম |
| Truck current location | যাচাই করা হতো না | Route-এর মধ্যে থাকতে হবে |
| Truck Origin অতিক্রম করেছে কি না | যাচাই করা হতো না | যাচাই করা হবে |
| IN_TRANSIT truck | Candidate হতে পারত | বাদ |
| AVAILABLE truck | Candidate | Candidate |

**উদাহরণ:**

<box border radius="lg" padding={3} gap={3}>
  <box gap={1}>
    <badge color="success">Compatible</badge>
    **DHAKA → SYLHET → CHITTAGONG**
    <text color="secondary" size="xs">Shipment origin DHAKA, destination CHITTAGONG হলে সঠিক ক্রম।</text>
  </box>
  <divider color="subtle"/>
  <box gap={1}>
    <badge color="danger">Incompatible</badge>
    **DHAKA → CHITTAGONG → SYLHET**
    <text color="secondary" size="xs">Destination origin-এর আগে চলে এসেছে।</text>
  </box>
  <divider color="subtle"/>
  <box gap={1}>
    <badge color="danger">Incompatible</badge>
    **DHAKA → SYLHET → CHITTAGONG**
    <text color="secondary" size="xs">Truck-এর current hub SYLHET হলে DHAKA origin ইতিমধ্যে অতিক্রম করেছে।</text>
  </box>
</box>

একটি বিষয় মনে রাখবে: এই validation ধরে নেয় `routeHubIds` একটি ordered route এবং `currentLocation.hubId` ওই route-এর মধ্যে আছে। তোমার বর্তমান test data এই structure অনুসরণ করে।

## Step 3: TypeScript check

ফাইলটি Save করে `apps/api` terminal-এ চালাও:

```bash
npx tsc --noEmit
```

**এখন শুধু এটুকু করো এবং `done` বলো।**

এরপর `rescue-execution.service.ts`-এ একই route-order validation যোগ করব। তারপর সবচেয়ে গুরুত্বপূর্ণ capacity ownership সমস্যা সমাধান করব, যাতে একটি shipment-এর reserved capacity ভুল করে অন্য shipment-এর জন্য release না হয়।

<!-- Original message ID: 0f703731-1419-4122-9119-cc16fe1aaa13 -->

### 60. User prompt / input — 2026-12-19 14:36:36 BDT

done

<!-- Original message ID: 2844dfff-65e8-4e10-993b-739150bd6de6 -->

### 61. ChatGPT response — 2026-12-19 14:36:47 BDT

ভালো! Route-order validation Planner-এ যুক্ত হয়েছে এবং TypeScript check-এ error আসেনি।

এবার একই validation **Execution Service**-এ যুক্ত করব। কারণ Planner কোনো truck-কে compatible বললেও execution-এর সময় database থেকে আবার route যাচাই করতে হবে।

## Step 2: `rescue-execution.service.ts` update

**Path:**

```text
apps/api/src/modules/rescue/rescue-execution.service.ts
```

### 1. Class-এর মধ্যে এই helper method যোগ করো

`class RescueExecutionService {`-এর ঠিক পরে বসাও:

```ts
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
```

### 2. Step 8-এর replacement capacity reservation loop পরিবর্তন করো

পুরোনো code-এর এই অংশটি খুঁজে বের করো:

```ts
// 8. Recheck and reserve replacement truck capacity atomically.
```

এই comment থেকে শুরু করে loop-এর শেষ পর্যন্ত সম্পূর্ণ replace করো:

```ts
        // 8. Recheck route, temperature and reserve capacity atomically.
        for (const assignment of rescuePlan.assignments) {
          // Fetch the latest replacement truck state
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
            candidateTruck.currentLocation?.hubId;

          const routeHubIds = [
            ...candidateTruck.routeHubIds,
          ];

          // Validate the ordered route using latest database values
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

          // Atomically reserve capacity.
          // Exact route and current hub matching ensure the
          // truck route has not changed after the previous read.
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

              // Exact array match preserves route ordering
              routeHubIds: routeHubIds,

              // Ensure current location has not changed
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

          // Record capacity reservation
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
```

এখানে দুটি স্তরে যাচাই হচ্ছে:

- সর্বশেষ database route পড়ে Origin → Destination-এর ক্রম যাচাই।
- Capacity reserve করার সময় একই route এবং current location এখনো অপরিবর্তিত আছে কি না যাচাই।

এতে Planner ও Execution-এর route validation একই নিয়ম অনুসরণ করবে।

---

### Step 3: TypeScript check

Save করে চালাও:

```bash
npx tsc --noEmit
```

তারপর:

```bash
npm run build
```

<text color="success" weight="medium" size="sm">Expected result</text>

কোনো TypeScript বা build error থাকবে না।

**এখন এই পরিবর্তনগুলো করো এবং ফলাফল জানাও।**

এরপর সবচেয়ে গুরুত্বপূর্ণ কাজ: **Capacity Reservation Ownership**। বর্তমানে truck-এর মোট `reservedCapacity` থেকে কোন shipment-এর কত capacity release হচ্ছে, সেটি আলাদা করে শনাক্ত করা যায় না। আমরা shipment-linked reservation ledger যোগ করে এই সমস্যাটি সমাধান করব।

<!-- Original message ID: 9b501a27-0e34-4e23-b1df-dc47f33431ed -->

### 62. User prompt / input — 2026-12-19 14:37:31 BDT

import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import { RescuePlanStatus } from "./rescue.interface";
import { EmergencyStatus } from "../emergencies/emergency.interface";
import { ShipmentStatus } from "../shipments/shipment.interface";
import { TruckStatus } from "../trucks/truck.interface";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class RescueExecutionService {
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

      // withTransaction provides transaction retry handling
      await session.withTransaction(async () => {
        // 2. Atomically claim the approved rescue plan.
        // Only one execution can transition APPROVED -> EXECUTED.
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

        const isValidPalletCount = (value: number): boolean =>
          Number.isSafeInteger(value) && value > 0;

        const affectedTruckIds = new Set<string>();
        const assignmentTruckIds = new Set<string>();

        let affectedPallets = 0;
        let assignedPallets = 0;

        for (const affected of rescuePlan.affectedTrucks) {
          const truckId = affected.truckId.toString();

          if (
            !isValidPalletCount(affected.palletCount) ||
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

        for (const assignment of rescuePlan.assignments) {
          const truckId = assignment.truckId.toString();

          if (
            !isValidPalletCount(assignment.palletCount) ||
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

        if (
          !isValidPalletCount(rescuePlan.requiredPallets) ||
          !isValidPalletCount(rescuePlan.allocatedPallets) ||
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
          !isValidPalletCount(shipment.palletCount) ||
          !isValidPalletCount(shipment.allocatedPallets) ||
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
              !isValidPalletCount(allocation.palletCount) ||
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

        // 7. Validate emergency affected trucks.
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
            currentAllocation.truckNumber !== affected.truckNumber
          ) {
            throw new AppError(
              `Shipment allocation changed: ${affected.truckNumber}`,
              409
            );
          }
        }

        // 8. Recheck and reserve replacement truck capacity atomically.
        for (const assignment of rescuePlan.assignments) {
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

              routeHubIds: {
                $all: [
                  shipment.originHubId,
                  shipment.destinationHubId,
                ],
              },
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
              `Replacement truck is no longer eligible: ${assignment.truckNumber}`,
              409
            );
          }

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
              },
            },
            session
          );
        }

        // 9. Release affected truck capacity atomically.
        for (const affected of rescuePlan.affectedTrucks) {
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
              `Unable to release affected truck capacity: ${affected.truckNumber}`,
              409
            );
          }

          await AuditLogService.createAuditLog(
            {
              action: AuditAction.TRUCK_CAPACITY_RELEASED,
              resourceType: "TRUCK",
              resourceId: affected.truckId.toString(),
              actor,
              description:
                "Affected truck capacity released during rescue execution",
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

        // 10. Rebuild shipment allocations.
        const updatedAllocations = shipment.allocations.map(
          (allocation) => ({
            truckId: allocation.truckId,
            truckNumber: allocation.truckNumber,
            palletCount: allocation.palletCount,
          })
        );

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

        // Add replacement allocations.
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

        // 11. Verify final allocation invariants.
        const finalAllocatedPallets = updatedAllocations.reduce(
          (total, allocation) => {
            if (!isValidPalletCount(allocation.palletCount)) {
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

        // Keep shipment DISRUPTED until physical transfer is confirmed.
        await shipment.save({ session });

        // 12. Keep emergency ACTION_REQUIRED.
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

        // 13. Shipment reassignment audit.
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

        // 14. Rescue execution audit.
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
    } catch (error) {
      throw error;
    } finally {
      await session.endSession();
    }
  }
}

export default new RescueExecutionService();

sompurno code thik kore daow

<!-- Original message ID: 9de6e5b5-1e07-4d75-88bc-de2cdcc6c6c4 -->

### 63. ChatGPT response — 2026-12-19 14:37:37 BDT

অবশ্যই। তোমার `rescue-execution.service.ts` সম্পূর্ণ update করে দিচ্ছি। আগের business logic বজায় রেখে নিচের উন্নতিগুলো যুক্ত করেছি:

1. Route-এর সঠিক ক্রম যাচাই।
2. Truck-এর বর্তমান অবস্থান যাচাই।
3. Execution-এর সময় সর্বশেষ database data দিয়ে compatibility পুনরায় যাচাই।
4. Capacity reserve করার সময় route ও current location পরিবর্তিত হয়েছে কি না যাচাই।
5. Mongoose-এর `returnDocument: "after"` বজায় রাখা।
6. Transaction ও audit log আগের মতো রাখা।

## সম্পূর্ণ updated `rescue-execution.service.ts`

**File path:**

```text
apps/api/src/modules/rescue/rescue-execution.service.ts
```

আগের সম্পূর্ণ code replace করে নিচেরটি paste করো।

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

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

    // Find current truck position
    const currentIndex = routeHubIds.indexOf(currentHubId);

    if (currentIndex === -1) {
      return false;
    }

    // Origin must not be behind the current truck position
    const originIndex = routeHubIds.indexOf(
      originHubId,
      currentIndex
    );

    if (originIndex === -1) {
      return false;
    }

    // Destination must occur after origin
    const destinationIndex = routeHubIds.indexOf(
      destinationHubId,
      originIndex + 1
    );

    return (
      destinationIndex !== -1 &&
      currentIndex <= originIndex &&
      originIndex < destinationIndex
    );
  }

  // Validate positive safe integer pallet count
  private isValidPalletCount(value: number): boolean {
    return Number.isSafeInteger(value) && value > 0;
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

      // All database changes must succeed together
      await session.withTransaction(async () => {

        // 2. Atomically claim the approved rescue plan.
        // Only one execution can transition APPROVED -> EXECUTED.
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

        // 3. Validate rescue plan structure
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

        // Validate affected truck allocations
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

        // Validate replacement assignments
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

        // Validate total pallet counts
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

        // 4. Validate active emergency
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

        // 5. Validate disrupted shipment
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

        // 6. Verify shipment allocation invariants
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

        // 7. Validate emergency affected trucks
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
            currentAllocation.truckNumber !== affected.truckNumber
          ) {
            throw new AppError(
              `Shipment allocation changed: ${affected.truckNumber}`,
              409
            );
          }
        }

        // 8. Recheck route, temperature and reserve capacity atomically
        for (const assignment of rescuePlan.assignments) {

          // Fetch latest replacement truck state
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
            candidateTruck.currentLocation?.hubId;

          const routeHubIds = [
            ...candidateTruck.routeHubIds,
          ];

          // Validate the ordered route using latest database values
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

          // Recheck temperature compatibility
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

          // Atomically reserve replacement truck capacity.
          // Exact route and hub matching prevent stale route usage.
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

              // Exact array match preserves route order
              routeHubIds,

              // Ensure current location has not changed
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

          // Record capacity reservation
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

        // 9. Release affected truck capacity atomically
        for (const affected of rescuePlan.affectedTrucks) {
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
              `Unable to release affected truck capacity: ${affected.truckNumber}`,
              409
            );
          }

          await AuditLogService.createAuditLog(
            {
              action: AuditAction.TRUCK_CAPACITY_RELEASED,
              resourceType: "TRUCK",
              resourceId: affected.truckId.toString(),
              actor,
              description:
                "Affected truck capacity released during rescue execution",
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

        // 10. Rebuild shipment allocations
        const updatedAllocations = shipment.allocations.map(
          (allocation) => ({
            truckId: allocation.truckId,
            truckNumber: allocation.truckNumber,
            palletCount: allocation.palletCount,
          })
        );

        // Remove affected truck allocations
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

        // Add replacement allocations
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

        // 11. Verify final allocation invariants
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

        // Keep shipment DISRUPTED until physical transfer is confirmed
        await shipment.save({ session });

        // 12. Keep emergency ACTION_REQUIRED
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

        // 13. Shipment reassignment audit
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

        // 14. Rescue execution audit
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

## Step 2: Build পরীক্ষা করো

ফাইল Save করার পরে `apps/api` terminal-এ:

```bash
npx tsc --noEmit
```

তারপর:

```bash
npm run build
```

<badge color="success">Expected</badge> দুটো command-ই error ছাড়া complete হবে।

---

## একটি গুরুত্বপূর্ণ বিষয় এখনো বাকি

এই code-এ route validation ঠিক হয়েছে। তবে affected truck-এর capacity release করার জায়গায় এখনো aggregate `reservedCapacity` ব্যবহার হচ্ছে।

এটি দিয়ে নিশ্চিত হওয়া যায় না যে release করা pallets সত্যিই এই shipment-এর reservation। একই truck একাধিক shipment বহন করলে অন্য shipment-এর reserved capacity ভুল করে release হওয়ার ঝুঁকি থাকে।

এটি ঠিক করার জন্য আমাদের shipment-linked **Capacity Reservation Ledger** তৈরি করতে হবে। সেটি আলাদা schema ও service পরিবর্তন, তাই এই code-এ ভুলভাবে অর্ধেক implementation যোগ করিনি।

প্রথমে এই file-এর TypeScript check এবং build result পাঠাও। তারপর reservation ownership-এর সম্পূর্ণ design ও code করব।

<!-- Original message ID: 24b4e9fc-9f58-4833-9608-cd1a9ae9f3b6 -->

### 64. User prompt / input — 2026-12-19 14:39:28 BDT

done

<!-- Original message ID: 7e6cf33c-a845-4359-8430-741284fadd61 -->

### 65. ChatGPT response — 2026-12-19 14:39:36 BDT

চমৎকার! এবার আমরা শেষ গুরুত্বপূর্ণ backend correctness issue নিয়ে কাজ করব: **Capacity Reservation Ownership**।

আমাদের লক্ষ্য হলো, একটি truck একাধিক shipment বহন করলেও কোনো shipment-এর emergency execution অন্য shipment-এর reserved capacity release করতে না পারে।

### আমাদের implementation plan

1. `TruckCapacityReservation` নামে নতুন model তৈরি।
2. প্রতিটি shipment allocation-এর সঙ্গে truck reservation সংরক্ষণ।
3. Rescue execution-এর সময় নির্দিষ্ট `shipmentId + truckId` দিয়ে capacity release।
4. সব পরিবর্তন MongoDB transaction-এর মধ্যে রাখা।
5. Partial release এবং duplicate execution test করা।

একটি বিষয় গুরুত্বপূর্ণ: আগের database-এ যেসব shipment allocation আছে, সেগুলোর reservation record-ও তৈরি করতে হবে। তাই সরাসরি নতুন model তৈরি করে পুরোনো data উপেক্ষা করব না।

### Step 1: প্রথমে এই ফাইলটি পাঠাও

```text
apps/api/src/modules/shipments/shipment.allocation.service.ts
```

সম্পূর্ণ code পাঠাও। প্রথমে initial shipment allocation কোথায় capacity reserve হচ্ছে, সেটি দেখে ledger integration তৈরি করব।

<!-- Original message ID: 6834e3cd-03ff-48fc-a3ef-de90c4d86c65 -->

### 66. User prompt / input — 2026-12-19 14:40:28 BDT

import mongoose from "mongoose";

import Truck from "../trucks/truck.model";
import { TruckStatus } from "../trucks/truck.interface";

import Shipment from "./shipment.model";
import { ShipmentStatus } from "./shipment.interface";

import IdempotencyService from "../idempotency/idempotency.service";
import { IdempotencyStatus } from "../idempotency/idempotency.interface";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

import AppError from "../../utils/AppError";

interface IAllocationResult {
  statusCode: number;
  body: Record<string, unknown>;
}

interface ITruckAllocation {
  truckId: mongoose.Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}

class ShipmentAllocationService {
  private readonly idempotencyScope = "SHIPMENT_ALLOCATE";

  // Find temperature-compatible trucks
  async findCompatibleTrucks(shipmentId: string) {
    const shipment = await Shipment.findById(shipmentId);

    if (!shipment) {
      throw new AppError("Shipment not found", 404);
    }

    if (shipment.status !== ShipmentStatus.PENDING) {
      throw new AppError(
        "Only pending shipments can be allocated",
        400
      );
    }

    const { minCelsius, maxCelsius } =
      shipment.requiredTemperatureRange;

    return Truck.find({
      isActive: true,
      status: TruckStatus.AVAILABLE,
      availableCapacity: { $gte: 1 },

      "temperatureRange.minCelsius": { $lte: minCelsius },
      "temperatureRange.maxCelsius": { $gte: maxCelsius },

      currentTemperature: {
        $gte: minCelsius,
        $lte: maxCelsius,
      },
    }).sort({ availableCapacity: -1 });
  }

  // Replay a previously completed request
  private async replayRequest(
    key: string,
    requestHash: string
  ): Promise<IAllocationResult | null> {
    const existingRecord = await IdempotencyService.findByKey(
      key,
      this.idempotencyScope
    );

    if (!existingRecord) {
      return null;
    }

    if (existingRecord.requestHash !== requestHash) {
      throw new AppError(
        "Idempotency key has already been used with a different request",
        409
      );
    }

    if (existingRecord.status === IdempotencyStatus.PROCESSING) {
      throw new AppError(
        "Request is currently being processed",
        409
      );
    }

    if (
      !existingRecord.responseStatus ||
      !existingRecord.responseBody
    ) {
      throw new AppError(
        "Stored idempotency response is unavailable",
        500
      );
    }

    return {
      statusCode: existingRecord.responseStatus,
      body: existingRecord.responseBody,
    };
  }

  // Allocate shipment across multiple trucks with idempotency
  async allocateShipment(
    shipmentId: string,
    idempotencyKey: string
  ): Promise<IAllocationResult> {
    if (!mongoose.Types.ObjectId.isValid(shipmentId)) {
      throw new AppError("Invalid shipment ID", 400);
    }

    const requestHash = IdempotencyService.generateRequestHash({
      shipmentId,
    });

    // Check for a previously completed request
    const previousResult = await this.replayRequest(
      idempotencyKey,
      requestHash
    );

    if (previousResult) {
      return previousResult;
    }

    const session = await mongoose.startSession();

    try {
      const transactionResult =
        await session.withTransaction<IAllocationResult>(
          async () => {
            // Check the idempotency key again inside transaction
            const existingRecord =
              await IdempotencyService.findByKey(
                idempotencyKey,
                this.idempotencyScope,
                session
              );

            if (existingRecord) {
              if (existingRecord.requestHash !== requestHash) {
                throw new AppError(
                  "Idempotency key has already been used with a different request",
                  409
                );
              }

              if (
                existingRecord.status ===
                IdempotencyStatus.COMPLETED
              ) {
                if (
                  !existingRecord.responseStatus ||
                  !existingRecord.responseBody
                ) {
                  throw new AppError(
                    "Stored idempotency response is unavailable",
                    500
                  );
                }

                return {
                  statusCode: existingRecord.responseStatus,
                  body: existingRecord.responseBody,
                };
              }

              throw new AppError(
                "Request is currently being processed",
                409
              );
            }

            // Find shipment
            const shipment = await Shipment.findById(
              shipmentId
            ).session(session);

            if (!shipment) {
              throw new AppError("Shipment not found", 404);
            }

            if (shipment.status !== ShipmentStatus.PENDING) {
              throw new AppError(
                "Shipment is not available for booking",
                400
              );
            }

            // Create idempotency processing record
            await IdempotencyService.createProcessingRecord(
              {
                key: idempotencyKey,
                scope: this.idempotencyScope,
                resourceId: shipment._id.toString(),
                requestHash,
              },
              session
            );

            const requiredPallets = shipment.palletCount;
            let remainingPallets = requiredPallets;

            const allocations: ITruckAllocation[] = [];

            const { minCelsius, maxCelsius } =
              shipment.requiredTemperatureRange;

            // Find compatible trucks
            const trucks = await Truck.find({
              isActive: true,
              status: TruckStatus.AVAILABLE,
              availableCapacity: { $gte: 1 },

              "temperatureRange.minCelsius": {
                $lte: minCelsius,
              },

              "temperatureRange.maxCelsius": {
                $gte: maxCelsius,
              },

              currentTemperature: {
                $gte: minCelsius,
                $lte: maxCelsius,
              },
            })
              .sort({ availableCapacity: -1 })
              .session(session);

            // Allocate pallets across trucks
            for (const truck of trucks) {
              if (remainingPallets <= 0) {
                break;
              }

              const palletsToAllocate = Math.min(
                remainingPallets,
                truck.availableCapacity
              );

              // Atomic truck capacity update
              const updatedTruck = await Truck.updateOne(
                {
                  _id: truck._id,
                  isActive: true,
                  status: TruckStatus.AVAILABLE,

                  availableCapacity: {
                    $gte: palletsToAllocate,
                  },

                  "temperatureRange.minCelsius": {
                    $lte: minCelsius,
                  },

                  "temperatureRange.maxCelsius": {
                    $gte: maxCelsius,
                  },

                  currentTemperature: {
                    $gte: minCelsius,
                    $lte: maxCelsius,
                  },
                },
                {
                  $inc: {
                    availableCapacity: -palletsToAllocate,
                    reservedCapacity: palletsToAllocate,
                  },
                },
                { session }
              );

              if (updatedTruck.matchedCount === 0) {
                continue;
              }

              allocations.push({
                truckId: truck._id,
                truckNumber: truck.truckNumber,
                palletCount: palletsToAllocate,
              });

              remainingPallets -= palletsToAllocate;
            }

            // Rollback if capacity is insufficient
            if (remainingPallets > 0) {
              throw new AppError(
                `Insufficient truck capacity. ${remainingPallets} pallets could not be allocated`,
                400
              );
            }

            // Update shipment
            const updatedShipment = await Shipment.updateOne(
              {
                _id: shipment._id,
                status: ShipmentStatus.PENDING,
              },
              {
                $set: {
                  allocatedPallets: requiredPallets,
                  allocations,
                  status: ShipmentStatus.BOOKED,
                },
              },
              { session }
            );

            if (updatedShipment.matchedCount === 0) {
              throw new AppError(
                "Shipment booking failed",
                409
              );
            }

            // Retrieve updated shipment
            const bookedShipment = await Shipment.findById(
              shipment._id
            ).session(session);

            if (!bookedShipment) {
              throw new AppError(
                "Updated shipment could not be retrieved",
                500
              );
            }

            // Build response body
            const responseBody: Record<string, unknown> = {
              success: true,
              message: "Shipment allocated successfully",
              data: bookedShipment.toObject(),
            };

            // Create audit log in the same transaction
            await AuditLogService.createAuditLog(
              {
                action: AuditAction.SHIPMENT_ALLOCATED,
                resourceType: "SHIPMENT",
                resourceId: shipment._id.toString(),
                actor: "SYSTEM",
                description: `Shipment ${shipment.shipmentNumber} allocated successfully`,
                metadata: {
                  shipmentNumber: shipment.shipmentNumber,
                  palletCount: requiredPallets,
                  allocations: allocations.map((allocation) => ({
                    truckId: allocation.truckId.toString(),
                    truckNumber: allocation.truckNumber,
                    palletCount: allocation.palletCount,
                  })),
                },
              },
              session
            );

            // Save the exact response in the same transaction
            await IdempotencyService.completeRequest(
              {
                key: idempotencyKey,
                scope: this.idempotencyScope,
                responseStatus: 200,
                responseBody,
              },
              session
            );

            return {
              statusCode: 200,
              body: responseBody,
            };
          }
        );

      if (!transactionResult) {
        throw new AppError(
          "Shipment allocation transaction failed",
          500
        );
      }

      return transactionResult;
    } catch (error) {
      // Handle duplicate key from concurrent requests
      const isDuplicateKey =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000;

      if (isDuplicateKey) {
        const replayedResult = await this.replayRequest(
          idempotencyKey,
          requestHash
        );

        if (replayedResult) {
          return replayedResult;
        }
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }
}

export default new ShipmentAllocationService();

<!-- Original message ID: f494b275-ce0c-4124-bfe7-d7c4996015d3 -->

### 67. ChatGPT response — 2026-12-19 14:40:50 BDT

তোমার `shipment.allocation.service.ts` দেখে বুঝেছি, এখানে truck-এর aggregate capacity update হচ্ছে, কিন্তু কোন Shipment কত pallets reserve করেছে তার আলাদা record নেই।

তাই এখন সরাসরি Execution Service পরিবর্তন করব না। প্রথমে Reservation Ledger তৈরি করব। এরপর Initial Allocation এবং Rescue Execution—দুটো জায়গাতেই একই ledger ব্যবহার করব।

## Step 1: নতুন Reservation Model তৈরি করো

**নতুন ফাইল:**

```text
apps/api/src/modules/trucks/truck-capacity-reservation.model.ts
```

VS Code Explorer থেকে `trucks` folder-এ New File তৈরি করে নিচের সম্পূর্ণ code paste করো।

<CodeBlock language="typescript" editable>
import mongoose, {
  Document,
  Schema,
  Types,
} from "mongoose";

export interface ITruckCapacityReservation extends Document {
  shipmentId: Types.ObjectId;
  truckId: Types.ObjectId;
  truckNumber: string;
  reservedPallets: number;
  createdAt: Date;
  updatedAt: Date;
}

const truckCapacityReservationSchema =
  new Schema<ITruckCapacityReservation>(
    {
      shipmentId: {
        type: Schema.Types.ObjectId,
        ref: "Shipment",
        required: true,
      },

      truckId: {
        type: Schema.Types.ObjectId,
        ref: "Truck",
        required: true,
      },

      truckNumber: {
        type: String,
        required: true,
        trim: true,
      },

      // Currently reserved pallets belonging to this shipment
      reservedPallets: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
      },
    },
    {
      timestamps: true,
      versionKey: false,
    }
  );

// One reservation record per shipment and truck
truckCapacityReservationSchema.index(
  {
    shipmentId: 1,
    truckId: 1,
  },
  {
    unique: true,
  }
);

// Find reservations belonging to a truck
truckCapacityReservationSchema.index({
  truckId: 1,
});

// Find all reservations belonging to a shipment
truckCapacityReservationSchema.index({
  shipmentId: 1,
});

const TruckCapacityReservation =
  mongoose.models.TruckCapacityReservation ||
  mongoose.model<ITruckCapacityReservation>(
    "TruckCapacityReservation",
    truckCapacityReservationSchema
  );

export default TruckCapacityReservation;
</CodeBlock>

## Step 2: এই Model কীভাবে কাজ করবে?

উদাহরণ হিসেবে:

<box border radius="lg" padding={3} gap={3}>
  **Truck: TRK-001**
  <text color="secondary" size="xs">Aggregate reserved capacity: 15 pallets</text>
  <divider color="subtle"/>
  <row justify="between">
    Shipment A
    **5 pallets**
  </row>
  <row justify="between">
    Shipment B
    **10 pallets**
  </row>
  <divider color="subtle"/>
  <row justify="between">
    Total reservation
    <title color="success" size="xl" tabularNums>15</title>
  </row>
</box>

Shipment A-এর ৫ pallets release করতে হলে শুধু Shipment A-এর reservation কমবে। Shipment B-এর ১০ pallets অপরিবর্তিত থাকবে।

আমাদের ledger-এর `reservedPallets` হলো ওই Shipment-এর জন্য বর্তমানে সক্রিয় reserved capacity।

**একটি গুরুত্বপূর্ণ বিষয়:** তোমার database-এ আগের allocation-গুলো ইতিমধ্যে আছে। তাই নতুন ledger চালু করার আগে পুরোনো Shipment allocations থেকে reservation records backfill করতে হবে। পুরোনো data বাদ দিয়ে কাজ শুরু করব না।

### এখন তোমার কাজ

নতুন model file তৈরি করে code paste ও Save করো।

তারপর `done` বলো। পরবর্তী ধাপে `truck-capacity-reservation.service.ts` তৈরি করব, যেখানে transactional `addReservation()` এবং `releaseReservation()` থাকবে।

<!-- Original message ID: 3e9b112c-a56a-4bd7-a22a-9ca10791fd52 -->

### 68. User prompt / input — 2026-12-19 14:42:31 BDT

done

<!-- Original message ID: 66fc1d99-4319-4607-af9b-556fcf011299 -->

### 69. ChatGPT response — 2026-12-19 14:42:42 BDT

ভালো! এখন Reservation Ledger-এর জন্য service তৈরি করব। এই service নির্দিষ্ট Shipment-এর reservation যোগ এবং release করবে।

## Step 2: নতুন `truck-capacity-reservation.service.ts` তৈরি করো

**File path:**

```text
apps/api/src/modules/trucks/truck-capacity-reservation.service.ts
```

নিচের সম্পূর্ণ code paste করো।

<CodeBlock language="typescript" editable>
import mongoose, {
  ClientSession,
  Types,
} from "mongoose";

import TruckCapacityReservation from "./truck-capacity-reservation.model";

import AppError from "../../utils/AppError";

interface IReservationPayload {
  shipmentId: Types.ObjectId;
  truckId: Types.ObjectId;
  truckNumber: string;
  quantity: number;
  session: ClientSession;
}

class TruckCapacityReservationService {
  // Validate reservation payload
  private validatePayload(
    payload: IReservationPayload
  ): void {
    if (
      !Types.ObjectId.isValid(payload.shipmentId) ||
      !Types.ObjectId.isValid(payload.truckId)
    ) {
      throw new AppError(
        "Invalid shipment ID or truck ID for capacity reservation",
        400
      );
    }

    if (
      !payload.truckNumber ||
      payload.truckNumber.trim().length < 2
    ) {
      throw new AppError(
        "Invalid truck number for capacity reservation",
        400
      );
    }

    if (
      !Number.isSafeInteger(payload.quantity) ||
      payload.quantity <= 0
    ) {
      throw new AppError(
        "Reservation quantity must be a positive safe integer",
        400
      );
    }

    if (
      !payload.session ||
      !payload.session.inTransaction()
    ) {
      throw new AppError(
        "An active database transaction is required for capacity reservation",
        500
      );
    }
  }

  // Add or increase reservation for a specific shipment and truck
  async addReservation(
    payload: IReservationPayload
  ) {
    this.validatePayload(payload);

    const reservation =
      await TruckCapacityReservation.findOneAndUpdate(
        {
          shipmentId: payload.shipmentId,
          truckId: payload.truckId,
        },
        {
          $set: {
            truckNumber: payload.truckNumber.trim(),
          },
          $inc: {
            reservedPallets: payload.quantity,
          },
        },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
          setDefaultsOnInsert: true,
          session: payload.session,
        }
      );

    if (!reservation) {
      throw new AppError(
        "Unable to create or update truck capacity reservation",
        500
      );
    }

    return reservation;
  }

  // Release reservation belonging to a specific shipment and truck
  async releaseReservation(
    payload: IReservationPayload
  ) {
    this.validatePayload(payload);

    const reservation =
      await TruckCapacityReservation.findOneAndUpdate(
        {
          shipmentId: payload.shipmentId,
          truckId: payload.truckId,
          truckNumber: payload.truckNumber.trim(),
          reservedPallets: {
            $gte: payload.quantity,
          },
        },
        {
          $inc: {
            reservedPallets: -payload.quantity,
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
          session: payload.session,
        }
      );

    if (!reservation) {
      throw new AppError(
        `Insufficient reservation owned by shipment ${payload.shipmentId} for truck ${payload.truckNumber}`,
        409
      );
    }

    return reservation;
  }

  // Retrieve reservation for a specific shipment and truck
  async getReservation(
    shipmentId: Types.ObjectId,
    truckId: Types.ObjectId,
    session?: ClientSession
  ) {
    if (
      !Types.ObjectId.isValid(shipmentId) ||
      !Types.ObjectId.isValid(truckId)
    ) {
      throw new AppError(
        "Invalid shipment ID or truck ID",
        400
      );
    }

    const query = TruckCapacityReservation.findOne({
      shipmentId,
      truckId,
    });

    if (session) {
      query.session(session);
    }

    return query;
  }

  // Retrieve all reservations belonging to a shipment
  async getShipmentReservations(
    shipmentId: Types.ObjectId,
    session?: ClientSession
  ) {
    if (!Types.ObjectId.isValid(shipmentId)) {
      throw new AppError("Invalid shipment ID", 400);
    }

    const query = TruckCapacityReservation.find({
      shipmentId,
    }).sort({ createdAt: 1 });

    if (session) {
      query.session(session);
    }

    return query;
  }
}

export default new TruckCapacityReservationService();
</CodeBlock>

## Step 3: নতুন service কীভাবে কাজ করবে?

ধরো একই truck-এ দুটি shipment-এর reservation আছে:

| Shipment | Truck | Reserved |
|---|---|---:|
| SHIPMENT-A | TRK-001 | 5 |
| SHIPMENT-B | TRK-001 | 10 |

এখন SHIPMENT-A-এর ৫ pallets release করলে:

| Shipment | আগের | পরের |
|---|---:|---:|
| SHIPMENT-A | 5 | 0 |
| SHIPMENT-B | 10 | 10 |

এভাবে অন্য shipment-এর reservation পরিবর্তিত হবে না।

**আরও একটি নিরাপত্তা:** কোনো Shipment-এর record-এ প্রয়োজনীয় সংখ্যক reserved pallets না থাকলে service `409 Conflict` দেবে। Aggregate truck capacity পরিবর্তনের পাশাপাশি এই ledger update-ও একই transaction-এর মধ্যে করতে হবে।

## Step 4: এখন শুধু TypeScript check করো

`apps/api` terminal:

```bash
npx tsc --noEmit
```

একটি বিষয় মনে রেখো: এখনো পুরোনো Shipment allocations থেকে ledger তৈরি করা হয়নি এবং allocation/execution service-এ নতুন service যুক্ত করা হয়নি। তাই এখনই পুরোনো data দিয়ে rescue execution test করবে না।

`done` বললে পরবর্তী ধাপে `shipment.allocation.service.ts`-এ reservation ledger integration করব।

<!-- Original message ID: 5af6fb41-7b9f-44c3-b259-af977854262e -->

### 70. User prompt / input — 2026-12-19 16:42:45 BDT

done

<!-- Original message ID: 60e920c6-ced0-4401-bf24-993bea83bfad -->

### 71. ChatGPT response — 2026-12-19 16:42:56 BDT

চমৎকার! এখন নতুন Reservation Ledger-টি মূল Shipment Allocation workflow-এর সঙ্গে যুক্ত করব।

এর ফলে প্রতিটি নতুন shipment allocation-এর সময় দুটি কাজ একই MongoDB transaction-এ হবে:

1. Truck-এর `availableCapacity` ও `reservedCapacity` পরিবর্তন।
2. সেই Shipment-এর নামে Reservation Ledger তৈরি।

এগুলোর যেকোনো একটি ব্যর্থ হলে পুরো transaction rollback হবে।

## Step 3: `shipment.allocation.service.ts` সম্পূর্ণ update

**File path:**

```text
apps/api/src/modules/shipments/shipment.allocation.service.ts
```

আগের code সম্পূর্ণ replace করে নিচের code paste করো।

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import Truck from "../trucks/truck.model";
import { TruckStatus } from "../trucks/truck.interface";

import TruckCapacityReservationService from "../trucks/truck-capacity-reservation.service";

import Shipment from "./shipment.model";
import { ShipmentStatus } from "./shipment.interface";

import IdempotencyService from "../idempotency/idempotency.service";
import { IdempotencyStatus } from "../idempotency/idempotency.interface";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

import AppError from "../../utils/AppError";

interface IAllocationResult {
  statusCode: number;
  body: Record<string, unknown>;
}

interface ITruckAllocation {
  truckId: mongoose.Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}

class ShipmentAllocationService {
  private readonly idempotencyScope = "SHIPMENT_ALLOCATE";

  // Find temperature-compatible trucks
  async findCompatibleTrucks(shipmentId: string) {
    const shipment = await Shipment.findById(shipmentId);

    if (!shipment) {
      throw new AppError("Shipment not found", 404);
    }

    if (shipment.status !== ShipmentStatus.PENDING) {
      throw new AppError(
        "Only pending shipments can be allocated",
        400
      );
    }

    const { minCelsius, maxCelsius } =
      shipment.requiredTemperatureRange;

    return Truck.find({
      isActive: true,
      status: TruckStatus.AVAILABLE,
      availableCapacity: { $gte: 1 },

      "temperatureRange.minCelsius": { $lte: minCelsius },
      "temperatureRange.maxCelsius": { $gte: maxCelsius },

      currentTemperature: {
        $gte: minCelsius,
        $lte: maxCelsius,
      },
    }).sort({ availableCapacity: -1 });
  }

  // Replay a previously completed request
  private async replayRequest(
    key: string,
    requestHash: string
  ): Promise<IAllocationResult | null> {
    const existingRecord = await IdempotencyService.findByKey(
      key,
      this.idempotencyScope
    );

    if (!existingRecord) {
      return null;
    }

    if (existingRecord.requestHash !== requestHash) {
      throw new AppError(
        "Idempotency key has already been used with a different request",
        409
      );
    }

    if (existingRecord.status === IdempotencyStatus.PROCESSING) {
      throw new AppError(
        "Request is currently being processed",
        409
      );
    }

    if (
      !existingRecord.responseStatus ||
      !existingRecord.responseBody
    ) {
      throw new AppError(
        "Stored idempotency response is unavailable",
        500
      );
    }

    return {
      statusCode: existingRecord.responseStatus,
      body: existingRecord.responseBody,
    };
  }

  // Allocate shipment across multiple trucks with idempotency
  async allocateShipment(
    shipmentId: string,
    idempotencyKey: string
  ): Promise<IAllocationResult> {
    if (!mongoose.Types.ObjectId.isValid(shipmentId)) {
      throw new AppError("Invalid shipment ID", 400);
    }

    const requestHash = IdempotencyService.generateRequestHash({
      shipmentId,
    });

    // Check for a previously completed request
    const previousResult = await this.replayRequest(
      idempotencyKey,
      requestHash
    );

    if (previousResult) {
      return previousResult;
    }

    const session = await mongoose.startSession();

    try {
      const transactionResult =
        await session.withTransaction<IAllocationResult>(
          async () => {
            // Check the idempotency key again inside transaction
            const existingRecord =
              await IdempotencyService.findByKey(
                idempotencyKey,
                this.idempotencyScope,
                session
              );

            if (existingRecord) {
              if (existingRecord.requestHash !== requestHash) {
                throw new AppError(
                  "Idempotency key has already been used with a different request",
                  409
                );
              }

              if (
                existingRecord.status ===
                IdempotencyStatus.COMPLETED
              ) {
                if (
                  !existingRecord.responseStatus ||
                  !existingRecord.responseBody
                ) {
                  throw new AppError(
                    "Stored idempotency response is unavailable",
                    500
                  );
                }

                return {
                  statusCode: existingRecord.responseStatus,
                  body: existingRecord.responseBody,
                };
              }

              throw new AppError(
                "Request is currently being processed",
                409
              );
            }

            // Find shipment
            const shipment = await Shipment.findById(
              shipmentId
            ).session(session);

            if (!shipment) {
              throw new AppError("Shipment not found", 404);
            }

            if (shipment.status !== ShipmentStatus.PENDING) {
              throw new AppError(
                "Shipment is not available for booking",
                400
              );
            }

            // Create idempotency processing record
            await IdempotencyService.createProcessingRecord(
              {
                key: idempotencyKey,
                scope: this.idempotencyScope,
                resourceId: shipment._id.toString(),
                requestHash,
              },
              session
            );

            const requiredPallets = shipment.palletCount;
            let remainingPallets = requiredPallets;

            const allocations: ITruckAllocation[] = [];

            const { minCelsius, maxCelsius } =
              shipment.requiredTemperatureRange;

            // Find compatible trucks
            const trucks = await Truck.find({
              isActive: true,
              status: TruckStatus.AVAILABLE,
              availableCapacity: { $gte: 1 },

              "temperatureRange.minCelsius": {
                $lte: minCelsius,
              },

              "temperatureRange.maxCelsius": {
                $gte: maxCelsius,
              },

              currentTemperature: {
                $gte: minCelsius,
                $lte: maxCelsius,
              },
            })
              .sort({ availableCapacity: -1 })
              .session(session);

            // Allocate pallets across multiple trucks
            for (const truck of trucks) {
              if (remainingPallets <= 0) {
                break;
              }

              const palletsToAllocate = Math.min(
                remainingPallets,
                truck.availableCapacity
              );

              // Atomically reserve truck capacity
              const updatedTruck = await Truck.updateOne(
                {
                  _id: truck._id,
                  isActive: true,
                  status: TruckStatus.AVAILABLE,

                  availableCapacity: {
                    $gte: palletsToAllocate,
                  },

                  "temperatureRange.minCelsius": {
                    $lte: minCelsius,
                  },

                  "temperatureRange.maxCelsius": {
                    $gte: maxCelsius,
                  },

                  currentTemperature: {
                    $gte: minCelsius,
                    $lte: maxCelsius,
                  },
                },
                {
                  $inc: {
                    availableCapacity: -palletsToAllocate,
                    reservedCapacity: palletsToAllocate,
                  },
                },
                {
                  session,
                  runValidators: true,
                }
              );

              if (updatedTruck.modifiedCount !== 1) {
                continue;
              }

              // Create shipment-owned reservation in the same transaction
              await TruckCapacityReservationService.addReservation({
                shipmentId: shipment._id,
                truckId: truck._id,
                truckNumber: truck.truckNumber,
                quantity: palletsToAllocate,
                session,
              });

              allocations.push({
                truckId: truck._id,
                truckNumber: truck.truckNumber,
                palletCount: palletsToAllocate,
              });

              remainingPallets -= palletsToAllocate;
            }

            // Rollback if capacity is insufficient
            if (remainingPallets > 0) {
              throw new AppError(
                `Insufficient truck capacity. ${remainingPallets} pallets could not be allocated`,
                400
              );
            }

            // Update shipment
            const updatedShipment = await Shipment.updateOne(
              {
                _id: shipment._id,
                status: ShipmentStatus.PENDING,
              },
              {
                $set: {
                  allocatedPallets: requiredPallets,
                  allocations,
                  status: ShipmentStatus.BOOKED,
                },
              },
              { session }
            );

            if (updatedShipment.matchedCount === 0) {
              throw new AppError(
                "Shipment booking failed",
                409
              );
            }

            // Retrieve updated shipment
            const bookedShipment = await Shipment.findById(
              shipment._id
            ).session(session);

            if (!bookedShipment) {
              throw new AppError(
                "Updated shipment could not be retrieved",
                500
              );
            }

            // Build response body
            const responseBody: Record<string, unknown> = {
              success: true,
              message: "Shipment allocated successfully",
              data: bookedShipment.toObject(),
            };

            // Create audit log in the same transaction
            await AuditLogService.createAuditLog(
              {
                action: AuditAction.SHIPMENT_ALLOCATED,
                resourceType: "SHIPMENT",
                resourceId: shipment._id.toString(),
                actor: "SYSTEM",
                description: `Shipment ${shipment.shipmentNumber} allocated successfully`,
                metadata: {
                  shipmentNumber: shipment.shipmentNumber,
                  palletCount: requiredPallets,
                  allocations: allocations.map((allocation) => ({
                    truckId: allocation.truckId.toString(),
                    truckNumber: allocation.truckNumber,
                    palletCount: allocation.palletCount,
                  })),
                },
              },
              session
            );

            // Save the exact response in the same transaction
            await IdempotencyService.completeRequest(
              {
                key: idempotencyKey,
                scope: this.idempotencyScope,
                responseStatus: 200,
                responseBody,
              },
              session
            );

            return {
              statusCode: 200,
              body: responseBody,
            };
          }
        );

      if (!transactionResult) {
        throw new AppError(
          "Shipment allocation transaction failed",
          500
        );
      }

      return transactionResult;
    } catch (error) {
      // Handle duplicate key from concurrent requests
      const isDuplicateKey =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000;

      if (isDuplicateKey) {
        const replayedResult = await this.replayRequest(
          idempotencyKey,
          requestHash
        );

        if (replayedResult) {
          return replayedResult;
        }
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }
}

export default new ShipmentAllocationService();
</CodeBlock>

## Step 4: কী পরিবর্তন হলো?

নতুন allocation হলে একই transaction-এ ledger entry তৈরি হবে।

উদাহরণ:

| Shipment | Truck | Reserved pallets |
|---|---|---:|
| SHP-001 | TRK-001 | 5 |
| SHP-002 | TRK-001 | 10 |

একটি নতুন allocation ব্যর্থ হলে Truck capacity, Shipment update, Idempotency record এবং Reservation Ledger—সব পরিবর্তন rollback হবে।

## Step 5: TypeScript check

Save করে `apps/api` terminal-এ চালাও:

```bash
npx tsc --noEmit
```

তারপর:

```bash
npm run build
```

**এখনো Rescue Execution Service-এ ledger release/add যুক্ত হয়নি।** তাই পুরোনো বা নতুন কোনো shipment-এর rescue execution test এখন চালাবে না।

আরেকটি গুরুত্বপূর্ণ কাজ বাকি: পুরোনো Shipment allocations থেকে ledger backfill করতে হবে, তবে aggregate truck capacity দ্বিতীয়বার পরিবর্তন করা যাবে না।

প্রথমে build-এর ফলাফল জানাও।

<!-- Original message ID: d03f466b-134e-4e2b-9cec-4e3004fdacb3 -->

### 72. User prompt / input — 2026-12-19 16:46:18 BDT

build
ascha amader backend ki akhono full complete hoi nai? na aro korte hobe

<!-- Original message ID: a00c16db-8dac-42be-88a2-4dd55184701f -->

### 73. ChatGPT response — 2026-12-19 16:46:29 BDT

না, আমাদের backend এখনো পুরোপুরি complete হয়নি। তবে বেশিরভাগ গুরুত্বপূর্ণ core modules তৈরি হয়েছে এবং অনেকগুলো বাস্তবে test-ও করেছি।

তুমি যে পর্যায়ে পৌঁছেছ, সেখানে backend-এর মূল workflow কাজ করছে। এখন বাকি আছে কিছু গুরুত্বপূর্ণ consistency improvement এবং final testing।

## Backend-এর বর্তমান অবস্থা

<box border radius="lg" padding={3} gap={3}>
  <title size="lg">সম্পন্ন ও পরীক্ষিত modules</title>
  {#each ["Truck CRUD ও capacity management","Shipment CRUD ও multi-truck allocation","Idempotency ও duplicate request protection","Emergency reporting ও triage queue","Rescue plan generation, approval ও rejection","Rescue execution ও transactional rollback","Dispatcher audit logs","Physical cargo transfer confirmation","Concurrent rescue execution test"] as item}
    <row align="center" gap={2}>
      <icon name="check-circle-filled" color="success" size="sm"/>
      <text size="sm">{item}</text>
    </row>
  {/each}
  <divider color="subtle"/>
  <title size="lg">এখনো বাকি</title>
  {#each ["Capacity Reservation Ledger সম্পূর্ণ integration","পুরোনো Shipment allocations থেকে Ledger backfill","Rescue Execution-এ shipment-owned capacity release ও reserve","Shipment cancellation/delivery-তে capacity release যাচাই","Ledger consistency ও rollback testing","Route compatibility-এর edge-case testing","API integration ও error-case testing","Docker single-command startup verification"] as item}
    <row align="center" gap={2}>
      <icon name="circle" color="warning" size="sm"/>
      <text size="sm">{item}</text>
    </row>
  {/each}
</box>

## সবচেয়ে গুরুত্বপূর্ণ বাকি কাজ

**Capacity Reservation Ledger**

আমরা ইতিমধ্যে:
- `truck-capacity-reservation.model.ts` তৈরি করেছি।
- `truck-capacity-reservation.service.ts` তৈরি করেছি।
- `shipment.allocation.service.ts`-এ নতুন reservation record তৈরি যুক্ত করেছি।

কিন্তু এখনো তিনটি কাজ সম্পূর্ণ হয়নি:

1. পুরোনো Shipment data থেকে reservation ledger তৈরি করতে হবে। পুরোনো truck capacity আবার পরিবর্তন করা যাবে না।
2. `rescue-execution.service.ts`-এ সংশ্লিষ্ট Shipment-এর নিজের reservation-ই release করতে হবে।
3. Replacement truck-এর জন্য নতুন reservation তৈরি করতে হবে।

এগুলো শেষ না করে backend complete বলা ঠিক হবে না।

## Full assignment-এর জন্য আরও কাজ

তোমার Rajtech assignment-এ backend ছাড়াও Functional Frontend Operations Console এবং Docker-based startup প্রয়োজন। তাই সম্পূর্ণ project submission-ready করতেও সেগুলো যাচাই করতে হবে।

আর Planner এখন deterministic rule-based recommendation engine। এটিকে genuine AI/LLM inference বলে দাবি করব না।

## আমাদের পরবর্তী কাজ

প্রথমে সদ্য update করা `shipment.allocation.service.ts` compile হয়েছে কি না যাচাই করব।

`apps/api` terminal-এ চালাও:

```bash
npx tsc --noEmit
```

তারপর:

```bash
npm run build
```

এরপর আমরা Reservation Ledger-এর migration এবং Rescue Execution integration শেষ করব।

**আমাদের লক্ষ্য শুধু build error-free করা নয়; database-এর capacity, shipment allocation এবং reservation ledger—তিনটিকে সব পরিস্থিতিতে consistent রাখা।**

<!-- Original message ID: 0c359c5e-c6f1-4141-917b-b5bb917b8e7e -->

### 74. User prompt / input — 2026-12-19 16:47:26 BDT

done

<!-- Original message ID: 6e715d7c-8b6e-4028-aa36-d527d6e2d4b4 -->

### 75. ChatGPT response — 2026-12-19 16:47:38 BDT

দারুণ! তাহলে `shipment.allocation.service.ts`-এর build-ও সফল হয়েছে।

এবার **Reservation Ledger Backfill** করব। অর্থাৎ আগে থেকে database-এ থাকা Shipment allocations থেকে ledger records তৈরি করব।

এখানে একটি গুরুত্বপূর্ণ নিয়ম: পুরোনো truck capacity আবার reserve করব না। শুধু প্রতিটি Shipment ও Truck-এর বর্তমান allocation অনুযায়ী ledger record তৈরি বা update করব। Migration একাধিকবার চালালেও যেন duplicate reservation না হয়, সেটিও নিশ্চিত করব।

### Step 4: Migration script তৈরি করার প্রস্তুতি

প্রথমে এই দুটি বিষয় পাঠাও:

1. `apps/api/package.json`
2. MongoDB connection যেই ফাইলে আছে, যেমন `src/config/db.ts` বা `src/config/database.ts`।

এগুলো দেখে তোমার project-এর বর্তমান setup অনুযায়ী migration script তৈরি করব। তারপর dry-run করে records যাচাই করে migration চালাব।

**এখনো কোনো পুরোনো database record পরিবর্তন করবে না।**

<!-- Original message ID: df09e793-51c3-4ea2-bc7c-779cbf13c72d -->

### 76. User prompt / input — 2026-12-19 16:49:27 BDT

{
  "name": "@cold-chain/api",
  "version": "1.0.0",
  "private": true,
  "main": "dist/server.js",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "dependencies": {
    "cors": "^2.8.6",
    "dotenv": "^18.0.10",
    "express": "^5.3.0",
    "helmet": "^9.0.0",
    "mongoose": "^9.13.6",
    "morgan": "^1.12.1",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "@types/cors": "^2.8.19",
    "@types/express": "^5.0.6",
    "@types/morgan": "^1.9.10",
    "@types/node": "^26.6.12",
    "tsx": "^4.23.16",
    "typescript": "^7.0.2"
  }
}


import mongoose from "mongoose";

const connectDatabase = async (): Promise<void> => {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error("MONGODB_URI is not defined");
    }

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("✅ MongoDB connected successfully");
    console.log(`📦 Database: ${mongoose.connection.name}`);
    console.log(`🔗 Host: ${mongoose.connection.host}`);

  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    throw error;
  }
};

export default connectDatabase;

<!-- Original message ID: 2e66fae4-a1eb-42e3-8f74-3b3ca102f1bc -->

### 77. ChatGPT response — 2026-12-19 16:49:36 BDT

তোমার project setup দেখে migration script তৈরি করার জন্য প্রয়োজনীয় বিষয়গুলো বুঝেছি।

ভালো খবর হলো, নতুন dependency install করতে হবে না। তোমার project-এ ইতিমধ্যে `tsx`, `dotenv` এবং Mongoose আছে।

আমরা migration চালাব এভাবে:

```bash
npx tsx scripts/backfill-truck-reservations.ts
```

### Migration কীভাবে কাজ করবে?

1. Existing Shipment allocations পড়বে।
2. প্রতিটি `shipmentId + truckId` অনুযায়ী Reservation Ledger তৈরি করবে।
3. আগে থেকে ledger record থাকলে সেটি duplicate তৈরি না করে যাচাই করবে।
4. **Truck-এর `availableCapacity` বা `reservedCapacity` পরিবর্তন করবে না।**
5. Migration শেষে consistency report দেখাবে।

### এখন আরও দুটি ফাইল প্রয়োজন

Migration যেন Delivered বা Cancelled Shipment-এর capacity ভুলভাবে reserve না করে, সেজন্য তোমার বর্তমান business logic যাচাই করতে হবে।

**এই দুটি সম্পূর্ণ file পাঠাও:**

```text
apps/api/src/modules/shipments/shipment.model.ts
```

```text
apps/api/src/modules/shipments/shipment.service.ts
```

তোমার database connection file-এর exact path-টিও জানাবে।

`.env` বা MongoDB password পাঠানোর প্রয়োজন নেই।

এরপর তোমাকে সম্পূর্ণ migration script দেব, প্রথমে dry-run এবং তারপর যাচাই করে actual migration চালাব।

<!-- Original message ID: 4099085c-02f8-4eda-8146-c96edb2aed49 -->

### 78. User prompt / input — 2026-12-19 16:51:22 BDT

import mongoose, { Schema, Model } from "mongoose";

import {
  IShipment,
  ShipmentStatus,
  ShipmentPriority,
} from "./shipment.interface";

const temperatureRangeSchema = new Schema(
  {
    minCelsius: {
      type: Number,
      required: true,
    },
    maxCelsius: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const allocationSchema = new Schema(
  {
    truckId: {
      type: Schema.Types.ObjectId,
      ref: "Truck",
      required: true,
    },
    truckNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    palletCount: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const shipmentSchema = new Schema<IShipment>(
  {
    shipmentNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    cargoType: {
      type: String,
      required: true,
      trim: true,
    },

    palletCount: {
      type: Number,
      required: true,
      min: 1,
    },

    allocatedPallets: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    requiredTemperatureRange: {
      type: temperatureRangeSchema,
      required: true,
    },

    originHubId: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    destinationHubId: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    priority: {
      type: String,
      enum: Object.values(ShipmentPriority),
      default: ShipmentPriority.NORMAL,
    },

    status: {
      type: String,
      enum: Object.values(ShipmentStatus),
      default: ShipmentStatus.PENDING,
    },

    allocations: {
      type: [allocationSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: "__v",
  }
);

// Validation
shipmentSchema.pre("validate", function () {
  if (this.allocatedPallets > this.palletCount) {
    this.invalidate(
      "allocatedPallets",
      "Allocated pallets cannot exceed total pallet count"
    );
  }

