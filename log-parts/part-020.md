        if (emergency.status !== EmergencyStatus.ACTION_REQUIRED) {
          throw new AppError(
            "Emergency must be in ACTION_REQUIRED status",
            400
          );
        }

        if (emergency.physicalTransferConfirmedAt) {
          throw new AppError(
            "Physical transfer has already been confirmed",
            409
          );
        }

        // 2. Find shipment
        const shipment = await Shipment.findById(emergency.shipmentId)
          .session(session);

        if (!shipment) {
          throw new AppError("Shipment not found", 404);
        }

        if (shipment.status !== ShipmentStatus.DISRUPTED) {
          throw new AppError(
            "Shipment must be DISRUPTED before transfer confirmation",
            400
          );
        }

        // 3. Find executed rescue plan
        const rescuePlan = await RescuePlan.findOne({
          emergencyId: emergency._id,
          shipmentId: shipment._id,
          status: RescuePlanStatus.EXECUTED,
        }).session(session);

        if (!rescuePlan) {
          throw new AppError(
            "An executed rescue plan is required before transfer confirmation",
            400
          );
        }

        // 4. Validate rescue plan pallet totals
        const assignedPallets = rescuePlan.assignments.reduce(
          (total, assignment) =>
            total + assignment.palletCount,
          0
        );

        if (
          assignedPallets !== rescuePlan.requiredPallets ||
          rescuePlan.allocatedPallets !== rescuePlan.requiredPallets ||
          rescuePlan.unallocatedPallets !== 0
        ) {
          throw new AppError(
            "Rescue plan allocation is incomplete or inconsistent",
            400
          );
        }

        // 5. Verify replacement truck allocations still exist
        for (const assignment of rescuePlan.assignments) {
          const allocation = shipment.allocations.find(
            (item) =>
              item.truckId.toString() === assignment.truckId.toString() &&
              item.truckNumber === assignment.truckNumber
          );

          if (
            !allocation ||
            allocation.palletCount < assignment.palletCount
          ) {
            throw new AppError(
              `Replacement allocation verification failed for ${assignment.truckNumber}`,
              409
            );
          }
        }

        // 6. Verify shipment allocation total
        const totalAllocated = shipment.allocations.reduce(
          (total, allocation) =>
            total + allocation.palletCount,
          0
        );

        if (
          totalAllocated !== shipment.allocatedPallets ||
          totalAllocated !== shipment.palletCount
        ) {
          throw new AppError(
            "Shipment allocation is inconsistent",
            409
          );
        }

        // 7. Atomically confirm emergency
        const confirmedEmergency = await Emergency.findOneAndUpdate(
          {
            _id: emergency._id,
            status: EmergencyStatus.ACTION_REQUIRED,
            physicalTransferConfirmedAt: null,
          },
          {
            $set: {
              status: EmergencyStatus.RESOLVED,
              resolvedAt: new Date(),
              resolutionNotes: payload.notes,
              physicalTransferConfirmedAt: new Date(),
              physicalTransferConfirmedBy: payload.confirmedBy,
              physicalTransferReference: payload.transferReference,
              physicalTransferNotes: payload.notes,
            },
          },
          {
            returnDocument: "after",
            runValidators: true,
            session,
          }
        );

        if (!confirmedEmergency) {
          throw new AppError(
            "Emergency was already processed or confirmed",
            409
          );
        }

        // 8. Update shipment status
        shipment.status = ShipmentStatus.IN_TRANSIT;

        await shipment.save({ session });

        // 9. Create emergency audit log
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.DISPATCHER_OVERRIDE,
            resourceType: "EMERGENCY",
            resourceId: emergency._id.toString(),
            actor: payload.confirmedBy,
            description: "Physical cargo transfer confirmed and emergency resolved",
            metadata: {
              emergencyId: emergency._id.toString(),
              rescuePlanId: rescuePlan._id.toString(),
              shipmentId: shipment._id.toString(),
              shipmentNumber: shipment.shipmentNumber,
              confirmedBy: payload.confirmedBy,
              transferReference: payload.transferReference,
              physicalTransferConfirmed: true,
              confirmedAt:
                confirmedEmergency.physicalTransferConfirmedAt,
              assignments: rescuePlan.assignments.map((assignment) => ({
                truckId: assignment.truckId.toString(),
                truckNumber: assignment.truckNumber,
                palletCount: assignment.palletCount,
              })),
            },
          },
          session
        );

        return {
          emergency: confirmedEmergency,
          shipment,
          message: "Physical transfer confirmed and emergency resolved successfully",
        };
      });

      return result;
    } finally {
      await session.endSession();
    }
  }
}

export default new EmergencyService();

<!-- Original message ID: e6819104-8542-4923-ae51-97a170105929 -->

### 81. ChatGPT response — 2026-12-21 12:00:17 BDT

তোমার `emergency.service.ts` দেখে বুঝেছি, আমাদের existing Emergency creation workflow-ই reuse করা উচিত। এতে Shipment validation, transaction এবং Audit Log একইভাবে কাজ করবে।

এবার একটি নতুন method যোগ করব:

`createTemperatureDeviationEmergency()`

এটি নিশ্চিত করবে:
- Emergency Reason হবে `TEMPERATURE_DEVIATION`।
- সংশ্লিষ্ট Shipment-এর বর্তমানে allocated Truck ব্যবহার হবে।
- Affected pallet count হবে Truck-এর actual allocated pallet count।
- একই Shipment ও Truck-এর জন্য আগে থেকেই active temperature emergency থাকলে duplicate তৈরি হবে না।
- নতুন Emergency তৈরি হলে Shipment `DISRUPTED` হবে এবং Audit Log তৈরি হবে।

## Step 10: Update Emergency Service

ফাইল:

`apps/api/src/app/modules/emergencies/emergency.service.ts`

আগের code-এর সঙ্গে নিচের import পরিবর্তন করো।

```ts
import {
  EmergencyStatus,
  EmergencyReason,
  EmergencySeverity,
} from "./emergency.interface";
```

এরপর `getAllEmergencies()` method-এর ঠিক আগে নিচের সম্পূর্ণ method যোগ করো:

```ts
  // =========================================
  // AUTOMATIC TEMPERATURE DEVIATION EMERGENCY
  // =========================================
  async createTemperatureDeviationEmergency(payload: {
    shipmentId: string;
    truckId: string;
    condition: "BELOW_RANGE" | "ABOVE_RANGE";
    temperatureCelsius: number;
    minAllowedCelsius: number;
    maxAllowedCelsius: number;
    deviationCelsius: number;
  }) {
    if (
      !mongoose.Types.ObjectId.isValid(payload.shipmentId) ||
      !mongoose.Types.ObjectId.isValid(payload.truckId)
    ) {
      throw new AppError(
        "Invalid shipment or truck ID",
        400
      );
    }

    if (
      !Number.isFinite(payload.temperatureCelsius) ||
      !Number.isFinite(payload.minAllowedCelsius) ||
      !Number.isFinite(payload.maxAllowedCelsius) ||
      !Number.isFinite(payload.deviationCelsius) ||
      payload.deviationCelsius <= 0
    ) {
      throw new AppError(
        "Invalid temperature deviation information",
        400
      );
    }

    const session = await mongoose.startSession();

    try {
      const result = await session.withTransaction(async () => {
        // 1. Find shipment
        const shipment = await Shipment.findById(
          payload.shipmentId
        ).session(session);

        if (!shipment) {
          throw new AppError(
            "Shipment not found",
            404
          );
        }

        // 2. Reject closed shipments
        if (
          shipment.status === ShipmentStatus.CANCELLED ||
          shipment.status === ShipmentStatus.DELIVERED
        ) {
          throw new AppError(
            "Cannot create temperature emergency for a closed shipment",
            400
          );
        }

        // 3. Verify truck allocation
        const allocation = shipment.allocations.find(
          (item) =>
            item.truckId.toString() === payload.truckId
        );

        if (!allocation || allocation.palletCount <= 0) {
          throw new AppError(
            "Temperature monitoring truck is not allocated to this shipment",
            400
          );
        }

        // 4. Find an existing active temperature emergency
        const existingEmergency = await Emergency.findOne({
          shipmentId: shipment._id,
          reason: EmergencyReason.TEMPERATURE_DEVIATION,
          status: {
            $in: [
              EmergencyStatus.REPORTED,
              EmergencyStatus.INVESTIGATING,
              EmergencyStatus.ACTION_REQUIRED,
            ],
          },
          "affectedTrucks.truckId": allocation.truckId,
        }).session(session);

        // Prevent duplicate active emergencies
        if (existingEmergency) {
          return {
            emergency: existingEmergency,
            created: false,
            message:
              "An active temperature deviation emergency already exists",
          };
        }

        // 5. Generate emergency description
        const description =
          `Automatic temperature deviation detected for truck ${allocation.truckNumber}. ` +
          `Condition: ${payload.condition}. ` +
          `Actual temperature: ${payload.temperatureCelsius}°C. ` +
          `Allowed temperature range: ${payload.minAllowedCelsius}°C to ${payload.maxAllowedCelsius}°C. ` +
          `Temperature deviation: ${payload.deviationCelsius.toFixed(2)}°C. ` +
          `Immediate operational review is required.`;

        const reportedBy = "TEMPERATURE_MONITORING_SYSTEM";

        // 6. Create emergency
        const [emergency] = await Emergency.create(
          [
            {
              shipmentId: shipment._id,

              affectedTrucks: [
                {
                  truckId: allocation.truckId,
                  truckNumber: allocation.truckNumber,
                  palletCount: allocation.palletCount,
                },
              ],

              reason: EmergencyReason.TEMPERATURE_DEVIATION,

              // Initial operational severity.
              // Dispatchers can review and update it.
              severity: EmergencySeverity.HIGH,

              description,

              reportedBy,

              status: EmergencyStatus.REPORTED,
            },
          ],
          { session }
        );

        // 7. Mark shipment as disrupted
        shipment.status = ShipmentStatus.DISRUPTED;

        await shipment.save({ session });

        // 8. Create audit log
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.SHIPMENT_DISRUPTED,
            resourceType: "SHIPMENT",
            resourceId: shipment._id.toString(),
            actor: reportedBy,

            description:
              `Shipment ${shipment.shipmentNumber} automatically disrupted due to temperature deviation`,

            metadata: {
              emergencyId: emergency._id.toString(),

              reason: EmergencyReason.TEMPERATURE_DEVIATION,

              severity: EmergencySeverity.HIGH,

              truckId: allocation.truckId.toString(),

              truckNumber: allocation.truckNumber,

              palletCount: allocation.palletCount,

              condition: payload.condition,

              temperatureCelsius:
                payload.temperatureCelsius,

              minAllowedCelsius:
                payload.minAllowedCelsius,

              maxAllowedCelsius:
                payload.maxAllowedCelsius,

              deviationCelsius:
                payload.deviationCelsius,
            },
          },
          session
        );

        return {
          emergency,
          created: true,
          message:
            "Temperature deviation emergency created successfully",
        };
      });

      return result;
    } finally {
      await session.endSession();
    }
  }
```

### Automatic workflow এখন এমন হবে

<box border radius="lg" padding={3} gap={2}>
  <box background="rgba(239,68,68,0.08)" radius="md" padding={3}>
    **1. Temperature deviation detected**
    <text color="secondary" size="xs">যেমন: 2–8°C required, actual reading 10°C।</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary"/>
  </box>
  <box background="rgba(239,68,68,0.08)" radius="md" padding={3}>
    **2. Temperature Alert created**
    <badge color="danger">OPEN</badge>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary"/>
  </box>
  <box background="rgba(245,158,11,0.10)" radius="md" padding={3}>
    **3. Emergency created automatically**
    <text color="secondary" size="xs">Reason: TEMPERATURE_DEVIATION</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary"/>
  </box>
  <box background="rgba(245,158,11,0.10)" radius="md" padding={3}>
    **4. Shipment becomes DISRUPTED**
    <badge color="warning">DISRUPTED</badge>
  </box>
</box>

**Severity note:** এখানে automatic emergency-এর initial severity `HIGH` রাখা হয়েছে। পরে cargo-specific excursion duration ও operational policy অনুযায়ী severity rules আরও উন্নত করতে পারব।

এখন শুধু এই method যোগ করে save করো। `done` বললে পরের ধাপে `temperature.service.ts`-এর সঙ্গে Emergency Service connect করব।

<!-- Original message ID: afe2eef6-a131-4f30-924d-f9551d93b91b -->

### 82. User prompt / input — 2026-12-21 12:01:13 BDT

sompurno codes daow

<!-- Original message ID: 58515882-78bb-4a38-8d7e-268caac8da5f -->

### 83. ChatGPT response — 2026-12-21 12:01:17 BDT

অবশ্যই। এবার তোমাকে সম্পূর্ণ `emergency.service.ts` দিচ্ছি। আগের সব functionality অক্ষত রেখেছি এবং নতুন **Automatic Temperature Deviation Emergency** method যুক্ত করেছি।

**ফাইল:** `apps/api/src/app/modules/emergencies/emergency.service.ts`

আগের সব code মুছে নিচের সম্পূর্ণ code বসাও।

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import Emergency from "./emergency.model";
import Shipment from "../shipments/shipment.model";
import RescuePlan from "../rescue/rescue.model";

import {
  EmergencyStatus,
  EmergencyReason,
  EmergencySeverity,
} from "./emergency.interface";

import {
  ShipmentStatus,
} from "../shipments/shipment.interface";

import {
  RescuePlanStatus,
} from "../rescue/rescue.interface";

import {
  CreateEmergencyInput,
  UpdateEmergencyInput,
  ConfirmPhysicalTransferInput,
} from "./emergency.validation";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class EmergencyService {
  // =========================================
  // CREATE MANUAL EMERGENCY REPORT
  // =========================================
  async createEmergency(payload: CreateEmergencyInput) {
    const session = await mongoose.startSession();

    try {
      const createdEmergency = await session.withTransaction(
        async () => {
          const shipment = await Shipment.findById(
            payload.shipmentId
          ).session(session);

          if (!shipment) {
            throw new AppError("Shipment not found", 404);
          }

          if (
            shipment.status === ShipmentStatus.CANCELLED ||
            shipment.status === ShipmentStatus.DELIVERED
          ) {
            throw new AppError(
              "Cannot report emergency for a cancelled or delivered shipment",
              400
            );
          }

          const validatedAffectedTrucks =
            payload.affectedTrucks.map((affectedTruck) => {
              const allocation = shipment.allocations.find(
                (item) =>
                  item.truckId.toString() === affectedTruck.truckId
              );

              if (!allocation) {
                throw new AppError(
                  `Truck ${affectedTruck.truckId} is not allocated to this shipment`,
                  400
                );
              }

              if (
                affectedTruck.palletCount >
                allocation.palletCount
              ) {
                throw new AppError(
                  `Affected pallet count exceeds allocated pallets for truck ${allocation.truckNumber}`,
                  400
                );
              }

              return {
                truckId: allocation.truckId,
                truckNumber: allocation.truckNumber,
                palletCount: affectedTruck.palletCount,
              };
            });

          const [emergency] = await Emergency.create(
            [
              {
                ...payload,
                affectedTrucks: validatedAffectedTrucks,
                status: EmergencyStatus.REPORTED,
              },
            ],
            { session }
          );

          shipment.status = ShipmentStatus.DISRUPTED;

          await shipment.save({ session });

          await AuditLogService.createAuditLog(
            {
              action: AuditAction.SHIPMENT_DISRUPTED,
              resourceType: "SHIPMENT",
              resourceId: shipment._id.toString(),
              actor: payload.reportedBy,
              description: `Shipment ${shipment.shipmentNumber} reported as disrupted`,
              metadata: {
                emergencyId: emergency._id.toString(),
                reason: emergency.reason,
                severity: emergency.severity,
                description: emergency.description,
                affectedTrucks: validatedAffectedTrucks.map(
                  (truck) => ({
                    truckId: truck.truckId.toString(),
                    truckNumber: truck.truckNumber,
                    palletCount: truck.palletCount,
                  })
                ),
              },
            },
            session
          );

          return emergency;
        }
      );

      return createdEmergency;
    } finally {
      await session.endSession();
    }
  }

  // =========================================
  // AUTOMATIC TEMPERATURE DEVIATION EMERGENCY
  // =========================================
  async createTemperatureDeviationEmergency(payload: {
    shipmentId: string;
    truckId: string;
    condition: "BELOW_RANGE" | "ABOVE_RANGE";
    temperatureCelsius: number;
    minAllowedCelsius: number;
    maxAllowedCelsius: number;
    deviationCelsius: number;
  }) {
    // Validate IDs
    if (
      !mongoose.Types.ObjectId.isValid(payload.shipmentId) ||
      !mongoose.Types.ObjectId.isValid(payload.truckId)
    ) {
      throw new AppError(
        "Invalid shipment or truck ID",
        400
      );
    }

    // Validate temperature data
    if (
      !Number.isFinite(payload.temperatureCelsius) ||
      !Number.isFinite(payload.minAllowedCelsius) ||
      !Number.isFinite(payload.maxAllowedCelsius) ||
      !Number.isFinite(payload.deviationCelsius) ||
      payload.deviationCelsius <= 0 ||
      payload.minAllowedCelsius > payload.maxAllowedCelsius
    ) {
      throw new AppError(
        "Invalid temperature deviation information",
        400
      );
    }

    // Validate deviation condition
    const expectedDeviation =
      payload.condition === "BELOW_RANGE"
        ? payload.minAllowedCelsius - payload.temperatureCelsius
        : payload.temperatureCelsius - payload.maxAllowedCelsius;

    if (
      payload.deviationCelsius !== expectedDeviation ||
      expectedDeviation <= 0
    ) {
      throw new AppError(
        "Temperature deviation does not match the actual reading",
        400
      );
    }

    const session = await mongoose.startSession();

    try {
      const result = await session.withTransaction(
        async () => {
          // 1. Find shipment
          const shipment = await Shipment.findById(
            payload.shipmentId
          ).session(session);

          if (!shipment) {
            throw new AppError("Shipment not found", 404);
          }

          // 2. Reject closed shipments
          if (
            shipment.status === ShipmentStatus.CANCELLED ||
            shipment.status === ShipmentStatus.DELIVERED
          ) {
            throw new AppError(
              "Cannot create temperature emergency for a closed shipment",
              400
            );
          }

          // 3. Verify current shipment allocation
          const allocation = shipment.allocations.find(
            (item) =>
              item.truckId.toString() === payload.truckId
          );

          if (!allocation || allocation.palletCount <= 0) {
            throw new AppError(
              "Temperature monitoring truck is not allocated to this shipment",
              400
            );
          }

          // 4. Check for an existing active temperature emergency
          const existingEmergency = await Emergency.findOne({
            shipmentId: shipment._id,
            reason: EmergencyReason.TEMPERATURE_DEVIATION,
            status: {
              $in: [
                EmergencyStatus.REPORTED,
                EmergencyStatus.INVESTIGATING,
                EmergencyStatus.ACTION_REQUIRED,
              ],
            },
            "affectedTrucks.truckId": allocation.truckId,
          }).session(session);

          // Prevent duplicate active emergency
          if (existingEmergency) {
            return {
              emergency: existingEmergency,
              created: false,
              message:
                "An active temperature deviation emergency already exists",
            };
          }

          // 5. Prepare description
          const description =
            `Automatic temperature deviation detected for truck ${allocation.truckNumber}. ` +
            `Condition: ${payload.condition}. ` +
            `Actual temperature: ${payload.temperatureCelsius}°C. ` +
            `Allowed temperature range: ${payload.minAllowedCelsius}°C to ${payload.maxAllowedCelsius}°C. ` +
            `Temperature deviation: ${payload.deviationCelsius.toFixed(2)}°C. ` +
            `Immediate operational review is required.`;

          const reportedBy =
            "TEMPERATURE_MONITORING_SYSTEM";

          // 6. Create automatic emergency
          const [emergency] = await Emergency.create(
            [
              {
                shipmentId: shipment._id,

                affectedTrucks: [
                  {
                    truckId: allocation.truckId,
                    truckNumber: allocation.truckNumber,
                    palletCount: allocation.palletCount,
                  },
                ],

                reason: EmergencyReason.TEMPERATURE_DEVIATION,

                severity: EmergencySeverity.HIGH,

                description,

                reportedBy,

                status: EmergencyStatus.REPORTED,
              },
            ],
            { session }
          );

          // 7. Mark shipment as disrupted
          shipment.status = ShipmentStatus.DISRUPTED;

          await shipment.save({ session });

          // 8. Create audit log
          await AuditLogService.createAuditLog(
            {
              action: AuditAction.SHIPMENT_DISRUPTED,
              resourceType: "SHIPMENT",
              resourceId: shipment._id.toString(),
              actor: reportedBy,

              description:
                `Shipment ${shipment.shipmentNumber} automatically disrupted due to temperature deviation`,

              metadata: {
                emergencyId: emergency._id.toString(),

                reason: EmergencyReason.TEMPERATURE_DEVIATION,

                severity: EmergencySeverity.HIGH,

                truckId: allocation.truckId.toString(),

                truckNumber: allocation.truckNumber,

                palletCount: allocation.palletCount,

                condition: payload.condition,

                temperatureCelsius:
                  payload.temperatureCelsius,

                minAllowedCelsius:
                  payload.minAllowedCelsius,

                maxAllowedCelsius:
                  payload.maxAllowedCelsius,

                deviationCelsius:
                  payload.deviationCelsius,
              },
            },
            session
          );

          return {
            emergency,
            created: true,
            message:
              "Temperature deviation emergency created successfully",
          };
        }
      );

      return result;
    } finally {
      await session.endSession();
    }
  }

  // =========================================
  // GET ALL EMERGENCIES
  // =========================================
  async getAllEmergencies() {
    return Emergency.find()
      .populate(
        "shipmentId",
        "shipmentNumber customerName status priority"
      )
      .populate(
        "affectedTrucks.truckId",
        "truckNumber status currentLocation"
      )
      .sort({ createdAt: -1 });
  }

  // =========================================
  // GET EMERGENCY BY ID
  // =========================================
  async getEmergencyById(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const emergency = await Emergency.findById(emergencyId)
      .populate(
        "shipmentId",
        "shipmentNumber customerName status priority"
      )
      .populate(
        "affectedTrucks.truckId",
        "truckNumber status currentLocation"
      );

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    return emergency;
  }

  // =========================================
  // UPDATE EMERGENCY
  // =========================================
  async updateEmergency(
    emergencyId: string,
    payload: UpdateEmergencyInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    if (
      emergency.status === EmergencyStatus.RESOLVED ||
      emergency.status === EmergencyStatus.CANCELLED
    ) {
      throw new AppError(
        "Cannot update a resolved or cancelled emergency",
        400
      );
    }

    // Emergency cannot be resolved without physical transfer confirmation
    if (payload.status === EmergencyStatus.RESOLVED) {
      throw new AppError(
        "Use physical transfer confirmation to resolve this emergency",
        400
      );
    }

    Object.assign(emergency, payload);

    await emergency.save();

    return emergency;
  }

  // =========================================
  // CONFIRM PHYSICAL CARGO TRANSFER
  // =========================================
  async confirmPhysicalTransfer(
    emergencyId: string,
    payload: ConfirmPhysicalTransferInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      const result = await session.withTransaction(
        async () => {
          // 1. Find emergency
          const emergency = await Emergency.findById(
            emergencyId
          ).session(session);

          if (!emergency) {
            throw new AppError("Emergency not found", 404);
          }

          if (
            emergency.status !== EmergencyStatus.ACTION_REQUIRED
          ) {
            throw new AppError(
              "Emergency must be in ACTION_REQUIRED status",
              400
            );
          }

          if (emergency.physicalTransferConfirmedAt) {
            throw new AppError(
              "Physical transfer has already been confirmed",
              409
            );
          }

          // 2. Find shipment
          const shipment = await Shipment.findById(
            emergency.shipmentId
          ).session(session);

          if (!shipment) {
            throw new AppError("Shipment not found", 404);
          }

          if (shipment.status !== ShipmentStatus.DISRUPTED) {
            throw new AppError(
              "Shipment must be DISRUPTED before transfer confirmation",
              400
            );
          }

          // 3. Find executed rescue plan
          const rescuePlan = await RescuePlan.findOne({
            emergencyId: emergency._id,
            shipmentId: shipment._id,
            status: RescuePlanStatus.EXECUTED,
          }).session(session);

          if (!rescuePlan) {
            throw new AppError(
              "An executed rescue plan is required before transfer confirmation",
              400
            );
          }

          // 4. Validate rescue plan pallet totals
          const assignedPallets =
            rescuePlan.assignments.reduce(
              (total, assignment) =>
                total + assignment.palletCount,
              0
            );

          if (
            assignedPallets !== rescuePlan.requiredPallets ||
            rescuePlan.allocatedPallets !==
              rescuePlan.requiredPallets ||
            rescuePlan.unallocatedPallets !== 0
          ) {
            throw new AppError(
              "Rescue plan allocation is incomplete or inconsistent",
              400
            );
          }

          // 5. Verify replacement truck allocations
          for (const assignment of rescuePlan.assignments) {
            const allocation = shipment.allocations.find(
              (item) =>
                item.truckId.toString() ===
                  assignment.truckId.toString() &&
                item.truckNumber === assignment.truckNumber
            );

            if (
              !allocation ||
              allocation.palletCount < assignment.palletCount
            ) {
              throw new AppError(
                `Replacement allocation verification failed for ${assignment.truckNumber}`,
                409
              );
            }
          }

          // 6. Verify shipment allocation total
          const totalAllocated = shipment.allocations.reduce(
            (total, allocation) =>
              total + allocation.palletCount,
            0
          );

          if (
            totalAllocated !== shipment.allocatedPallets ||
            totalAllocated !== shipment.palletCount
          ) {
            throw new AppError(
              "Shipment allocation is inconsistent",
              409
            );
          }

          // 7. Atomically confirm emergency
          const confirmedEmergency =
            await Emergency.findOneAndUpdate(
              {
                _id: emergency._id,
                status: EmergencyStatus.ACTION_REQUIRED,
                physicalTransferConfirmedAt: null,
              },
              {
                $set: {
                  status: EmergencyStatus.RESOLVED,
                  resolvedAt: new Date(),
                  resolutionNotes: payload.notes,
                  physicalTransferConfirmedAt: new Date(),
                  physicalTransferConfirmedBy:
                    payload.confirmedBy,
                  physicalTransferReference:
                    payload.transferReference,
                  physicalTransferNotes: payload.notes,
                },
              },
              {
                returnDocument: "after",
                runValidators: true,
                session,
              }
            );

          if (!confirmedEmergency) {
            throw new AppError(
              "Emergency was already processed or confirmed",
              409
            );
          }

          // 8. Update shipment status
          shipment.status = ShipmentStatus.IN_TRANSIT;

          await shipment.save({ session });

          // 9. Create audit log
          await AuditLogService.createAuditLog(
            {
              action: AuditAction.DISPATCHER_OVERRIDE,
              resourceType: "EMERGENCY",
              resourceId: emergency._id.toString(),
              actor: payload.confirmedBy,

              description:
                "Physical cargo transfer confirmed and emergency resolved",

              metadata: {
                emergencyId: emergency._id.toString(),

                rescuePlanId: rescuePlan._id.toString(),

                shipmentId: shipment._id.toString(),

                shipmentNumber: shipment.shipmentNumber,

                confirmedBy: payload.confirmedBy,

                transferReference: payload.transferReference,

                physicalTransferConfirmed: true,

                confirmedAt:
                  confirmedEmergency.physicalTransferConfirmedAt,

                assignments: rescuePlan.assignments.map(
                  (assignment) => ({
                    truckId: assignment.truckId.toString(),
                    truckNumber: assignment.truckNumber,
                    palletCount: assignment.palletCount,
                  })
                ),
              },
            },
            session
          );

          return {
            emergency: confirmedEmergency,
            shipment,
            message:
              "Physical transfer confirmed and emergency resolved successfully",
          };
        }
      );

      return result;
    } finally {
      await session.endSession();
    }
  }
}

export default new EmergencyService();
</CodeBlock>

### এই ফাইলের কাজ

এখন Emergency Service-এ দুটি আলাদা creation workflow আছে:

| Method | কাজ |
|---|---|
| `createEmergency()` | Dispatcher manually Emergency তৈরি করে |
| `createTemperatureDeviationEmergency()` | Temperature Monitoring System স্বয়ংক্রিয়ভাবে Emergency তৈরি করে |

Automatic method-এ একই Shipment ও Truck-এর জন্য active temperature emergency থাকলে নতুন duplicate তৈরি করবে না।

<text color="warning" weight="medium" size="sm">গুরুত্বপূর্ণ:</text> এই method এখনো Temperature Service থেকে call করা হয়নি। পরের ধাপে সেটি connect করব। এছাড়া duplicate check বর্তমান transaction-এর মধ্যে করা হয়েছে; concurrent requests-এর race condition পুরোপুরি আটকাতে পরবর্তীতে database-level idempotency protection যোগ করা উচিত।

কোড বসিয়ে `done` বলো। এরপর `temperature.service.ts`-এ Emergency integration যুক্ত করব।

<!-- Original message ID: 2d963809-6960-48de-baa6-f66b5a0bc149 -->

### 84. User prompt / input — 2026-12-21 12:02:02 BDT

done

<!-- Original message ID: ed2328f8-4e3b-4c3f-a993-55c7b3c05051 -->

### 85. ChatGPT response — 2026-12-21 12:02:10 BDT

ভালো। এবার Temperature Monitoring-এর সঙ্গে Emergency Management connect করব।

এখন থেকে কোনো temperature reading allowed range-এর বাইরে গেলে:

1. Temperature Reading save হবে।
2. Automatic Temperature Alert তৈরি হবে।
3. Emergency Service call হবে।
4. একই Shipment ও Truck-এর active temperature emergency থাকলে duplicate তৈরি হবে না।
5. নতুন Emergency তৈরি হলে Shipment `DISRUPTED` হবে।

## Step 11: Update Temperature Service

ফাইল:

`apps/api/src/app/modules/temperature/temperature.service.ts`

আগের সম্পূর্ণ code মুছে নিচের code বসাও।

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import TemperatureReading from "./temperature.model";
import TemperatureAlertService from "./temperature-alert.service";

import {
  TemperatureCondition,
} from "./temperature.interface";

import {
  CreateTemperatureReadingInput,
  GetTemperatureReadingsQuery,
} from "./temperature.validation";

import EmergencyService from "../emergencies/emergency.service";

import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import AppError from "../../utils/AppError";

class TemperatureService {
  // =========================================
  // DETERMINE TEMPERATURE CONDITION
  // =========================================
  private getTemperatureCondition(
    temperatureCelsius: number,
    minAllowedCelsius: number,
    maxAllowedCelsius: number
  ): TemperatureCondition {
    if (temperatureCelsius < minAllowedCelsius) {
      return TemperatureCondition.BELOW_RANGE;
    }

    if (temperatureCelsius > maxAllowedCelsius) {
      return TemperatureCondition.ABOVE_RANGE;
    }

    return TemperatureCondition.NORMAL;
  }

  // =========================================
  // CALCULATE TEMPERATURE DEVIATION
  // =========================================
  private getTemperatureDeviation(
    temperatureCelsius: number,
    minAllowedCelsius: number,
    maxAllowedCelsius: number,
    condition: TemperatureCondition
  ): number {
    if (condition === TemperatureCondition.BELOW_RANGE) {
      return minAllowedCelsius - temperatureCelsius;
    }

    if (condition === TemperatureCondition.ABOVE_RANGE) {
      return temperatureCelsius - maxAllowedCelsius;
    }

    return 0;
  }

  // =========================================
  // CREATE TEMPERATURE READING
  // =========================================
  async createTemperatureReading(
    input: CreateTemperatureReadingInput
  ) {
    const {
      truckId,
      shipmentId,
      temperatureCelsius,
      source,
      sensorId,
      recordedAt,
    } = input;

    // 1. Validate ObjectIds
    if (
      !mongoose.Types.ObjectId.isValid(truckId) ||
      !mongoose.Types.ObjectId.isValid(shipmentId)
    ) {
      throw new AppError(
        "Invalid truck or shipment ID",
        400
      );
    }

    // 2. Validate temperature
    if (!Number.isFinite(temperatureCelsius)) {
      throw new AppError(
        "Temperature must be a valid finite number",
        400
      );
    }

    // 3. Find shipment
    const shipment = await Shipment.findById(shipmentId);

    if (!shipment) {
      throw new AppError("Shipment not found", 404);
    }

    // 4. Reject closed shipments
    if (
      shipment.status === "CANCELLED" ||
      shipment.status === "DELIVERED"
    ) {
      throw new AppError(
        "Temperature readings cannot be added to cancelled or delivered shipments",
        400
      );
    }

    // 5. Get shipment temperature requirements
    const minAllowedCelsius =
      shipment.requiredTemperatureRange.minCelsius;

    const maxAllowedCelsius =
      shipment.requiredTemperatureRange.maxCelsius;

    if (
      !Number.isFinite(minAllowedCelsius) ||
      !Number.isFinite(maxAllowedCelsius) ||
      minAllowedCelsius > maxAllowedCelsius
    ) {
      throw new AppError(
        "Shipment has an invalid temperature requirement",
        400
      );
    }

    // 6. Verify truck exists
    const truckExists = await Truck.exists({
      _id: truckId,
    });

    if (!truckExists) {
      throw new AppError(
        "Truck not found",
        404
      );
    }

    // 7. Verify current truck allocation
    const allocation = shipment.allocations.find(
      (item) => item.truckId.toString() === truckId
    );

    if (!allocation || allocation.palletCount <= 0) {
      throw new AppError(
        "Temperature monitoring truck is not currently allocated to this shipment",
        400
      );
    }

    // 8. Determine temperature condition
    const condition = this.getTemperatureCondition(
      temperatureCelsius,
      minAllowedCelsius,
      maxAllowedCelsius
    );

    // 9. Calculate deviation
    const deviationCelsius = this.getTemperatureDeviation(
      temperatureCelsius,
      minAllowedCelsius,
      maxAllowedCelsius,
      condition
    );

    // 10. Validate reading date
    const readingDate = recordedAt
      ? new Date(recordedAt)
      : new Date();

    if (Number.isNaN(readingDate.getTime())) {
      throw new AppError(
        "Invalid temperature reading date",
        400
      );
    }

    if (readingDate.getTime() > Date.now()) {
      throw new AppError(
        "Temperature reading date cannot be in the future",
        400
      );
    }

    // =========================================
    // SAVE TEMPERATURE READING
    // =========================================

    const reading = await TemperatureReading.create({
      truckId,
      shipmentId,
      temperatureCelsius,
      minAllowedCelsius,
      maxAllowedCelsius,
      condition,
      source,
      sensorId,
      recordedAt: readingDate,
    });

    // =========================================
    // AUTOMATIC TEMPERATURE ALERT
    // =========================================

    const alert =
      await TemperatureAlertService.createAlertFromReading(
        reading
      );

    // =========================================
    // AUTOMATIC EMERGENCY INTEGRATION
    // =========================================

    let emergencyResult = null;

    if (condition !== TemperatureCondition.NORMAL) {
      emergencyResult =
        await EmergencyService.createTemperatureDeviationEmergency({
          shipmentId,
          truckId,
          condition,
          temperatureCelsius,
          minAllowedCelsius,
          maxAllowedCelsius,
          deviationCelsius,
        });
    }

    // =========================================
    // POPULATE READING REFERENCES
    // =========================================

    await reading.populate([
      {
        path: "truckId",
        select: "truckNumber status currentLocation",
      },
      {
        path: "shipmentId",
        select: "shipmentNumber customerName status cargoType",
      },
    ]);

    // =========================================
    // RESPONSE
    // =========================================

    return {
      reading,

      alert,

      emergency: emergencyResult?.emergency ?? null,

      emergencyCreated: emergencyResult?.created ?? false,

      message:
        condition === TemperatureCondition.NORMAL
          ? "Temperature reading recorded successfully"
          : "Temperature deviation detected. Alert and emergency processing completed.",

      temperatureStatus: condition,
    };
  }

  // =========================================
  // GET TEMPERATURE READINGS
  // =========================================
  async getTemperatureReadings(
    query: GetTemperatureReadingsQuery
  ) {
    const page = Math.max(
      1,
      Math.floor(Number(query.page) || 1)
    );

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(query.limit) || 10))
    );

    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};

    // Filter by truck
    if (query.truckId) {
      filter.truckId = query.truckId;
    }

    // Filter by shipment
    if (query.shipmentId) {
      filter.shipmentId = query.shipmentId;
    }

    // Filter by condition
    if (query.condition) {
      filter.condition = query.condition;
    }

    // Filter by source
    if (query.source) {
      filter.source = query.source;
    }

    // Filter by recorded date
    if (query.startDate || query.endDate) {
      const recordedAt: {
        $gte?: Date;
        $lte?: Date;
      } = {};

      if (query.startDate) {
        recordedAt.$gte = new Date(query.startDate);
      }

      if (query.endDate) {
        recordedAt.$lte = new Date(query.endDate);
      }

      filter.recordedAt = recordedAt;
    }

    const [readings, total] = await Promise.all([
      TemperatureReading.find(filter)
        .populate(
          "truckId",
          "truckNumber status currentLocation"
        )
        .populate(
          "shipmentId",
          "shipmentNumber customerName status cargoType"
        )
        .sort({
          recordedAt: -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      TemperatureReading.countDocuments(filter),
    ]);

    return {
      readings,

      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export default new TemperatureService();
</CodeBlock>

### এখন Integration Flow

<box border radius="lg" padding={3} gap={2}>
  **Temperature Reading**
  <divider color="subtle"/>
  <row align="center" justify="between">
    Normal Reading
    <badge color="success">NORMAL</badge>
  </row>
  <text color="secondary" size="xs">Reading সংরক্ষণ হবে, Emergency তৈরি হবে না।</text>
  <divider color="subtle"/>
  <row align="center" justify="between">
    Deviation Reading
    <badge color="danger">ALERT</badge>
  </row>
  <text color="secondary" size="xs">Automatic Alert এবং Temperature Emergency তৈরির চেষ্টা হবে।</text>
  <divider color="subtle"/>
  **Shipment → DISRUPTED**
  <text color="secondary" size="xs">Emergency নতুন তৈরি হলে Shipment disrupted হবে।</text>
</box>

**একটি গুরুত্বপূর্ণ technical note:** বর্তমানে Reading, Alert এবং Emergency আলাদা database operation-এ সংরক্ষিত হচ্ছে; সবগুলো একটিমাত্র transaction-এ নেই। তাই Emergency creation ব্যর্থ হলে আগের Reading ও Alert database-এ থেকে যেতে পারে। Production-ready করার সময় transactional workflow বা reliable retry mechanism যোগ করব।

এখন ফাইলটি বসিয়ে `done` বলো। এরপর Temperature Alert-এর জন্য Controller তৈরি করব।

<!-- Original message ID: 55e799d3-a1ab-47b8-9988-d8f6ec6b09ee -->

### 86. User prompt / input — 2026-12-21 12:02:59 BDT

done

<!-- Original message ID: 89263886-9f94-4556-964c-bd9800ad5a7e -->

### 87. ChatGPT response — 2026-12-21 12:03:04 BDT

ভালো। এবার তৈরি করব **Temperature Alert Controller**। এটি Frontend/API request থেকে Alert list, details, acknowledge এবং resolve operation পরিচালনা করবে।

## Step 12: Temperature Alert Controller

ফাইল তৈরি করো:

`apps/api/src/app/modules/temperature/temperature-alert.controller.ts`

সম্পূর্ণ কোড:

<CodeBlock language="typescript" editable>
import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import TemperatureAlertService from "./temperature-alert.service";

import {
  acknowledgeTemperatureAlertSchema,
  resolveTemperatureAlertSchema,
  getTemperatureAlertsQuerySchema,
} from "./temperature-alert.validation";

class TemperatureAlertController {
  // =========================================
  // GET ALL TEMPERATURE ALERTS
  // =========================================
  getTemperatureAlerts: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const query = getTemperatureAlertsQuerySchema.parse(
        req.query
      );

      const result =
        await TemperatureAlertService.getTemperatureAlerts(
          query
        );

      res.status(200).json({
        success: true,
        message: "Temperature alerts retrieved successfully",
        data: result.alerts,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  // =========================================
  // GET TEMPERATURE ALERT BY ID
  // =========================================
  getTemperatureAlertById: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const alert = 
        await TemperatureAlertService.getTemperatureAlertById(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Temperature alert retrieved successfully",
        data: alert,
      });
    } catch (error) {
      next(error);
    }
  };

  // =========================================
  // ACKNOWLEDGE TEMPERATURE ALERT
  // =========================================
  acknowledgeTemperatureAlert: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validatedData =
        acknowledgeTemperatureAlertSchema.parse(req.body);

      const alert =
        await TemperatureAlertService.acknowledgeTemperatureAlert(
          req.params.id as string,
          validatedData
        );

      res.status(200).json({
        success: true,
        message: "Temperature alert acknowledged successfully",
        data: alert,
      });
    } catch (error) {
      next(error);
    }
  };

  // =========================================
  // RESOLVE TEMPERATURE ALERT
  // =========================================
  resolveTemperatureAlert: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validatedData =
        resolveTemperatureAlertSchema.parse(req.body);

      const alert =
        await TemperatureAlertService.resolveTemperatureAlert(
          req.params.id as string,
          validatedData
        );

      res.status(200).json({
        success: true,
        message: "Temperature alert resolved successfully",
        data: alert,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new TemperatureAlertController();
</CodeBlock>

### Controller-এর API operations

| Operation | Method | কাজ |
|---|---|---|
| Get alerts | GET | সব Alert, pagination ও filters |
| Get details | GET | Single Alert details |
| Acknowledge | PATCH | OPEN → ACKNOWLEDGED |
| Resolve | PATCH | ACKNOWLEDGED → RESOLVED |

এখানে Controller-এর ভেতরেই Zod validation রাখা হয়েছে, তাই এই চারটি operation-এ invalid input Service পর্যন্ত যাবে না।

**ফাইলটি তৈরি করে `done` বলো।** এরপর Temperature Reading Controller তৈরি করব।

<!-- Original message ID: 356b5905-dcce-42d7-bc4a-943ce45334d4 -->

### 88. User prompt / input — 2026-12-21 12:03:42 BDT

done

<!-- Original message ID: d7839b17-657f-4ed3-b9cb-ee50eb21e2cf -->

### 89. ChatGPT response — 2026-12-21 12:03:45 BDT

ভালো। এবার তৈরি করব **Temperature Reading Controller**। এটি temperature reading তৈরি এবং history retrieval পরিচালনা করবে।

## Step 13: Temperature Reading Controller

ফাইল তৈরি করো:

`apps/api/src/app/modules/temperature/temperature.controller.ts`

সম্পূর্ণ কোড:

<CodeBlock language="typescript" editable>
import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import TemperatureService from "./temperature.service";

import {
  createTemperatureReadingSchema,
  getTemperatureReadingsQuerySchema,
} from "./temperature.validation";

class TemperatureController {
  // =========================================
  // CREATE TEMPERATURE READING
  // =========================================
  createTemperatureReading: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validatedData =
        createTemperatureReadingSchema.parse(req.body);

      const result =
        await TemperatureService.createTemperatureReading(
          validatedData
        );

      res.status(201).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  // =========================================
  // GET ALL TEMPERATURE READINGS
  // =========================================
  getTemperatureReadings: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validatedQuery =
        getTemperatureReadingsQuerySchema.parse(req.query);

      const result =
        await TemperatureService.getTemperatureReadings(
          validatedQuery
        );

      res.status(200).json({
        success: true,
        message: "Temperature readings retrieved successfully",
        data: result.readings,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new TemperatureController();
</CodeBlock>

### API operations

| Method | Endpoint-এর কাজ | Response |
|---|---|---|
| POST | Temperature reading তৈরি | Reading + Alert + Emergency |
| GET | Temperature history | Readings + Pagination |

**বিশেষ বিষয়:** POST request-এ শুধু `truckId`, `shipmentId`, `temperatureCelsius`, `source` ইত্যাদি পাঠানো যাবে। `condition` এবং allowed temperature range Backend নিজেই নির্ধারণ করবে।

ফাইলটি তৈরি করে `done` বলো। এরপর `temperature.routes.ts` তৈরি করব।

<!-- Original message ID: d928d99d-0352-4382-ab4c-fd5a2e6a6286 -->

### 90. User prompt / input — 2026-12-21 12:04:45 BDT

done

<!-- Original message ID: fc40d397-4516-46f8-9841-94d428c63f43 -->

### 91. ChatGPT response — 2026-12-21 12:04:48 BDT

ভালো। এবার Temperature Module-এর সব API endpoint connect করব।

## Step 14: Temperature Routes

ফাইল তৈরি করো:

`apps/api/src/app/modules/temperature/temperature.routes.ts`

সম্পূর্ণ কোড:

<CodeBlock language="typescript" editable>
import { Router } from "express";

import TemperatureController from "./temperature.controller";
import TemperatureAlertController from "./temperature-alert.controller";

const router = Router();

// =========================================
// TEMPERATURE READING ROUTES
// =========================================

// Create temperature reading
router.post(
  "/readings",
  TemperatureController.createTemperatureReading
);

// Get temperature readings with pagination and filters
router.get(
  "/readings",
  TemperatureController.getTemperatureReadings
);

// =========================================
// TEMPERATURE ALERT ROUTES
// =========================================

// Get all temperature alerts
router.get(
  "/alerts",
  TemperatureAlertController.getTemperatureAlerts
);

// Get single temperature alert
router.get(
  "/alerts/:id",
  TemperatureAlertController.getTemperatureAlertById
);

// Acknowledge temperature alert
router.patch(
  "/alerts/:id/acknowledge",
  TemperatureAlertController.acknowledgeTemperatureAlert
);

// Resolve temperature alert
router.patch(
  "/alerts/:id/resolve",
  TemperatureAlertController.resolveTemperatureAlert
);

export default router;
</CodeBlock>

### এখন আমাদের API endpoints

ধরা হচ্ছে এই Router `/api/temperature` path-এ mount করা হবে।

| Method | Endpoint |
|---|---|
| POST | `/api/temperature/readings` |
| GET | `/api/temperature/readings` |
| GET | `/api/temperature/alerts` |
| GET | `/api/temperature/alerts/:id` |
| PATCH | `/api/temperature/alerts/:id/acknowledge` |
| PATCH | `/api/temperature/alerts/:id/resolve` |

**পরবর্তী ধাপ:** `app.ts`-এ Temperature Router register করব। তার আগে এই ফাইলটি তৈরি করে `done` বলো।

<!-- Original message ID: 35527103-efdc-4418-9704-2ec6c4f8014a -->

### 92. User prompt / input — 2026-12-21 12:05:41 BDT

import { Router } from "express";

import truckRouter from "../modules/trucks/truck.route";
import shipmentRouter from "../modules/shipments/shipment.routes";
import auditLogRouter from "../modules/audit-logs/audit-log.routes";
import emergencyRouter from "../modules/emergencies/emergency.routes";
import rescueRouter from "../modules/rescue/rescue.routes";

const router = Router();

// Truck module routes
router.use("/trucks", truckRouter);

// Shipment module routes
router.use("/shipments", shipmentRouter);


router.use("/audit-logs", auditLogRouter);

router.use("/emergencies", emergencyRouter);

router.use("/rescue", rescueRouter);

export default router;

<!-- Original message ID: 9c24edbd-a113-4e45-ba2c-5e2642b29088 -->

### 93. ChatGPT response — 2026-12-21 12:05:43 BDT

এটাই তোমার main `app.routes.ts` file। এখানে Temperature Router import করে register করতে হবে।

ফাইলের সম্পূর্ণ updated code:

**ফাইল:** `apps/api/src/app/routes/app.routes.ts` (তোমার বর্তমান ফাইলের path অনুযায়ী)

```ts
import { Router } from "express";

import truckRouter from "../modules/trucks/truck.route";
import shipmentRouter from "../modules/shipments/shipment.routes";
import auditLogRouter from "../modules/audit-logs/audit-log.routes";
import emergencyRouter from "../modules/emergencies/emergency.routes";
import rescueRouter from "../modules/rescue/rescue.routes";
import temperatureRouter from "../modules/temperature/temperature.routes";

const router = Router();

// Truck module routes
router.use("/trucks", truckRouter);

// Shipment module routes
router.use("/shipments", shipmentRouter);

// Audit Log module routes
router.use("/audit-logs", auditLogRouter);

// Emergency module routes
router.use("/emergencies", emergencyRouter);

// Rescue Planner module routes
router.use("/rescue", rescueRouter);

// Temperature Monitoring module routes
router.use("/temperature", temperatureRouter);

export default router;
```

এখন Temperature-এর ৬টি endpoint main API router-এর সঙ্গে connected হবে।

ফাইলটি save করে `done` বলো। এরপর TypeScript build check করব।

<!-- Original message ID: 94c57e6b-1a4e-4910-ad3f-4e860244ffea -->

### 94. User prompt / input — 2026-12-21 12:06:21 BDT

done

<!-- Original message ID: 21fb5ad4-4eca-4050-8c74-2fea91fd4952 -->

### 95. ChatGPT response — 2026-12-21 12:06:26 BDT

ভালো। Temperature Module এখন main API router-এর সঙ্গে যুক্ত হয়েছে।

এবার Backend TypeScript build check করব।

`apps/api` folder-এর terminal-এ চালাও:

```bash
npm run build
```

Build সফল হলে `done` বলো। Error এলে সম্পূর্ণ error output পাঠাও।

এরপর Temperature Module-এর API testing শুরু করব—প্রথমে Normal Reading, তারপর Temperature Deviation, Automatic Alert এবং Emergency creation যাচাই করব।

<!-- Original message ID: 48a2ea3e-4e73-4a80-825d-257e0960aa16 -->

### 96. User prompt / input — 2026-12-21 12:07:58 BDT

done

<!-- Original message ID: 40e25bcf-ce40-4d9c-be0a-265873ab6ccc -->

### 97. ChatGPT response — 2026-12-21 12:08:04 BDT

চমৎকার! ধরে নিচ্ছি Backend TypeScript build সফল হয়েছে।

যেহেতু Temperature Module-এর Backend code পরিবর্তন করেছি, এবার Docker API rebuild করতে হবে।

Project root `D:\cold-chain-platform` থেকে চালাও:

```bash
docker-compose up -d --build api
```

তারপর যাচাই করো:

```bash
docker-compose ps
```

API `Up` এবং MongoDB `healthy` থাকলে `done` বলো।

এরপর Postman দিয়ে একে একে test করব:

1. Normal Temperature Reading
2. Temperature Deviation Reading
3. Automatic Temperature Alert
4. Automatic Emergency Creation
5. Alert Acknowledge ও Resolve

সবগুলো test করে তারপর Frontend Temperature Dashboard তৈরি করব।

<!-- Original message ID: 14cebaa3-20e3-4414-b3a3-29da7cf66fc1 -->

### 98. User prompt / input — 2026-12-21 12:18:38 BDT

done

<!-- Original message ID: 693cd1d5-7f38-4eb6-b319-76c714a844d8 -->

### 99. ChatGPT response — 2026-12-21 12:18:47 BDT

চমৎকার! Docker rebuild সম্পন্ন। এবার Temperature Monitoring API Postman দিয়ে test করব।

## Step 15: Normal Temperature Reading Test

প্রথমে আগের Rescue workflow-তে ব্যবহার করা Shipment-টি নাও। সেটি এখন `IN_TRANSIT` এবং নতুন replacement truck allocated থাকার কথা।

### ১৫.১ প্রয়োজনীয় ID সংগ্রহ

Shipment Details থেকে সংগ্রহ করো:

- Shipment `_id`
- বর্তমানে allocated replacement Truck-এর `_id`
- `requiredTemperatureRange.minCelsius`
- `requiredTemperatureRange.maxCelsius`

### ১৫.২ Postman Request

<row align="center" gap={2}>
  <badge color="success">POST</badge>
  **http://localhost:5000/api/temperature/readings**
</row>

Headers:

```text
Content-Type: application/json
```

Body → raw → JSON:

```json
{
  "truckId": "YOUR_ALLOCATED_TRUCK_ID",
  "shipmentId": "YOUR_SHIPMENT_ID",
  "temperatureCelsius": 5,
  "source": "MANUAL"
}
```

এখানে `5` শুধু তখনই ব্যবহার করবে যখন Shipment-এর required range `2°C–8°C`। অন্য range হলে minimum ও maximum-এর মাঝামাঝি একটি temperature দেবে।

**খেয়াল রাখবে:** `condition`, `minAllowedCelsius` বা `maxAllowedCelsius` পাঠাবে না। Backend নিজেই এগুলো নির্ধারণ করবে।

### Expected Result

<badge color="success">201 Created</badge>

```json
{
  "success": true,
  "data": {
    "reading": {
      "condition": "NORMAL"
    },
    "alert": null,
    "emergency": null,
    "emergencyCreated": false,
    "temperatureStatus": "NORMAL"
  }
}
```

এটি expected response-এর একটি সংক্ষিপ্ত উদাহরণ।

এখন Postman request পাঠিয়ে response দেখাও। এরপর Temperature Deviation test করব।

<!-- Original message ID: d5bed2da-2f91-4406-a36a-5287109f85d8 -->

### 100. User prompt / input — 2026-12-21 12:24:32 BDT

{
    "success": false,
    "message": "Internal server error",
    "errors": null
}
post theke create hoi na kano?

<!-- Original message ID: e0ba2ce0-cf27-4926-bd96-bf4212501a22 -->

### 101. ChatGPT response — 2026-12-21 12:24:38 BDT

এই error-এর মানে Backend request পেয়েছে, কিন্তু Service বা MongoDB operation-এর মধ্যে কোনো exception হয়েছে। Postman শুধু generic `Internal server error` দেখাচ্ছে; আসল কারণ জানতে Docker logs দেখতে হবে।

এখন অনুমান করে code পরিবর্তন করব না।

## Step 1: Backend error বের করো

Project root `D:\cold-chain-platform` থেকে এই command চালাও:

```bash
docker-compose logs --tail=150 api
```

Output-এর মধ্যে `Error`, `ValidationError`, `CastError`, `MongoServerError` অথবা stack trace খুঁজে সম্পূর্ণ অংশটি পাঠাও।

## Step 2: Request Body যাচাই

তুমি যে Postman request পাঠিয়েছ, সেটির JSON-ও পাঠাও।

```json
{
  "truckId": "YOUR_ALLOCATED_TRUCK_ID",
  "shipmentId": "YOUR_SHIPMENT_ID",
  "temperatureCelsius": 5,
  "source": "MANUAL"
}
```

সঙ্গে Shipment-এর এই তথ্যগুলো দরকার:

- `status`
- `requiredTemperatureRange`
- `allocations`

**এখন একই POST request বারবার পাঠিও না।**

Docker logs এবং request body পেলে নির্দিষ্ট error খুঁজে সম্পূর্ণ সংশোধিত code দেব। আমাদের লক্ষ্য হলো প্রথমে `NORMAL` reading সফল করা, তারপর automatic Alert এবং Emergency creation পরীক্ষা করা।

<!-- Original message ID: d40a8add-62ad-4770-9326-083b38a8b8f6 -->

### 102. User prompt / input — 2026-12-21 12:25:26 BDT

$ docker-compose logs --tail=150 api
cold-chain-api  | 
cold-chain-api  | > @cold-chain/api@1.0.0 start
cold-chain-api  | > node dist/server.js
cold-chain-api  | 
cold-chain-api  | ◇ injected env (0) from .env
cold-chain-api  | ✅ MongoDB connected successfully
cold-chain-api  | 📦 Database: cold_chain
cold-chain-api  | 🔗 Host: mongo
cold-chain-api  | 🚀 Server running on port 5000
cold-chain-api  | 🌐 Health: http://localhost:5000/api/health
cold-chain-api  | GET /api/temperature/readings**?utm_source=chatgpt.com 404 99.976 ms - 165
cold-chain-api  | GET /api/temperature/readings**?utm_source=chatgpt.com 404 45.501 ms - 165
cold-chain-api  | Internal Server Error: ZodError: [
cold-chain-api  |   {
cold-chain-api  |     "origin": "string",
cold-chain-api  |     "code": "invalid_format",
cold-chain-api  |     "format": "regex",
cold-chain-api  |     "pattern": "/^[0-9a-fA-F]{24}$/",
cold-chain-api  |     "path": [
cold-chain-api  |       "truckId"
cold-chain-api  |     ],
cold-chain-api  |     "message": "Invalid MongoDB ObjectId"
cold-chain-api  |   },
cold-chain-api  |   {
cold-chain-api  |     "origin": "string",
cold-chain-api  |     "code": "invalid_format",
cold-chain-api  |     "format": "regex",
cold-chain-api  |     "pattern": "/^[0-9a-fA-F]{24}$/",
cold-chain-api  |     "path": [
cold-chain-api  |       "shipmentId"
cold-chain-api  |     ],
cold-chain-api  |     "message": "Invalid MongoDB ObjectId"
cold-chain-api  |   }
cold-chain-api  | ]
cold-chain-api  |     at createTemperatureReading (/app/dist/modules/temperature/temperature.controller.js:14:91)
cold-chain-api  |     at Layer.handleRequest (/app/node_modules/router/lib/layer.js:169:33)
cold-chain-api  |     at next (/app/node_modules/router/lib/route.js:163:13)
cold-chain-api  |     at Route.dispatch (/app/node_modules/router/lib/route.js:123:3)
cold-chain-api  |     at handle (/app/node_modules/router/index.js:449:11)
cold-chain-api  |     at Layer.handleRequest (/app/node_modules/router/lib/layer.js:169:33)
cold-chain-api  |     at /app/node_modules/router/index.js:309:15
cold-chain-api  |     at processParams (/app/node_modules/router/index.js:619:12)
cold-chain-api  |     at next (/app/node_modules/router/index.js:305:5)
cold-chain-api  |     at Function.handle (/app/node_modules/router/index.js:187:3)
cold-chain-api  | POST /api/temperature/readings 500 749.448 ms - 65
cold-chain-api  | Internal Server Error: ZodError: [
cold-chain-api  |   {
cold-chain-api  |     "origin": "string",
cold-chain-api  |     "code": "invalid_format",
cold-chain-api  |     "format": "regex",
cold-chain-api  |     "pattern": "/^[0-9a-fA-F]{24}$/",
cold-chain-api  |     "path": [
cold-chain-api  |       "truckId"
cold-chain-api  |     ],
cold-chain-api  |     "message": "Invalid MongoDB ObjectId"
cold-chain-api  |   },
cold-chain-api  |   {
cold-chain-api  |     "origin": "string",
cold-chain-api  |     "code": "invalid_format",
cold-chain-api  |     "format": "regex",
cold-chain-api  |     "pattern": "/^[0-9a-fA-F]{24}$/",
cold-chain-api  |     "path": [
cold-chain-api  |       "shipmentId"
cold-chain-api  |     ],
cold-chain-api  |     "message": "Invalid MongoDB ObjectId"
cold-chain-api  |   }
cold-chain-api  | ]
cold-chain-api  |     at createTemperatureReading (/app/dist/modules/temperature/temperature.controller.js:14:91)
cold-chain-api  |     at Layer.handleRequest (/app/node_modules/router/lib/layer.js:169:33)
cold-chain-api  |     at next (/app/node_modules/router/lib/route.js:163:13)
cold-chain-api  |     at Route.dispatch (/app/node_modules/router/lib/route.js:123:3)
cold-chain-api  |     at handle (/app/node_modules/router/index.js:449:11)
cold-chain-api  |     at Layer.handleRequest (/app/node_modules/router/lib/layer.js:169:33)
cold-chain-api  |     at /app/node_modules/router/index.js:309:15
cold-chain-api  |     at processParams (/app/node_modules/router/index.js:619:12)
cold-chain-api  |     at next (/app/node_modules/router/index.js:305:5)
cold-chain-api  |     at Function.handle (/app/node_modules/router/index.js:187:3)
cold-chain-api  | POST /api/temperature/readings 500 1634.903 ms - 65
cold-chain-api  | Internal Server Error: ZodError: [
cold-chain-api  |   {
cold-chain-api  |     "origin": "string",
cold-chain-api  |     "code": "invalid_format",
cold-chain-api  |     "format": "regex",
cold-chain-api  |     "pattern": "/^[0-9a-fA-F]{24}$/",
cold-chain-api  |     "path": [
cold-chain-api  |       "truckId"
cold-chain-api  |     ],
cold-chain-api  |     "message": "Invalid MongoDB ObjectId"
cold-chain-api  |   },
cold-chain-api  |   {
cold-chain-api  |     "origin": "string",
cold-chain-api  |     "code": "invalid_format",
cold-chain-api  |     "format": "regex",
cold-chain-api  |     "pattern": "/^[0-9a-fA-F]{24}$/",
cold-chain-api  |     "path": [
cold-chain-api  |       "shipmentId"
cold-chain-api  |     ],
cold-chain-api  |     "message": "Invalid MongoDB ObjectId"
cold-chain-api  |   }
cold-chain-api  | ]
cold-chain-api  |     at createTemperatureReading (/app/dist/modules/temperature/temperature.controller.js:14:91)
cold-chain-api  |     at Layer.handleRequest (/app/node_modules/router/lib/layer.js:169:33)
cold-chain-api  |     at next (/app/node_modules/router/lib/route.js:163:13)
cold-chain-api  |     at Route.dispatch (/app/node_modules/router/lib/route.js:123:3)
cold-chain-api  |     at handle (/app/node_modules/router/index.js:449:11)
cold-chain-api  |     at Layer.handleRequest (/app/node_modules/router/lib/layer.js:169:33)
cold-chain-api  |     at /app/node_modules/router/index.js:309:15
cold-chain-api  |     at processParams (/app/node_modules/router/index.js:619:12)
cold-chain-api  |     at next (/app/node_modules/router/index.js:305:5)
cold-chain-api  |     at Function.handle (/app/node_modules/router/index.js:187:3)
cold-chain-api  | POST /api/temperature/readings 500 24.455 ms - 65
cold-chain-api  | Internal Server Error: ZodError: [
cold-chain-api  |   {
cold-chain-api  |     "origin": "string",
cold-chain-api  |     "code": "invalid_format",
cold-chain-api  |     "format": "regex",
cold-chain-api  |     "pattern": "/^[0-9a-fA-F]{24}$/",
cold-chain-api  |     "path": [
cold-chain-api  |       "truckId"
cold-chain-api  |     ],
cold-chain-api  |     "message": "Invalid MongoDB ObjectId"
cold-chain-api  |   },
cold-chain-api  |   {
cold-chain-api  |     "origin": "string",
cold-chain-api  |     "code": "invalid_format",
cold-chain-api  |     "format": "regex",
cold-chain-api  |     "pattern": "/^[0-9a-fA-F]{24}$/",
cold-chain-api  |     "path": [
cold-chain-api  |       "shipmentId"
cold-chain-api  |     ],
cold-chain-api  |     "message": "Invalid MongoDB ObjectId"
cold-chain-api  |   }
cold-chain-api  | ]
cold-chain-api  |     at createTemperatureReading (/app/dist/modules/temperature/temperature.controller.js:14:91)
cold-chain-api  |     at Layer.handleRequest (/app/node_modules/router/lib/layer.js:169:33)
cold-chain-api  |     at next (/app/node_modules/router/lib/route.js:163:13)
cold-chain-api  |     at Route.dispatch (/app/node_modules/router/lib/route.js:123:3)
cold-chain-api  |     at handle (/app/node_modules/router/index.js:449:11)
cold-chain-api  |     at Layer.handleRequest (/app/node_modules/router/lib/layer.js:169:33)
cold-chain-api  |     at /app/node_modules/router/index.js:309:15
cold-chain-api  |     at processParams (/app/node_modules/router/index.js:619:12)
cold-chain-api  |     at next (/app/node_modules/router/index.js:305:5)
cold-chain-api  |     at Function.handle (/app/node_modules/router/index.js:187:3)
cold-chain-api  | POST /api/temperature/readings 500 72.205 ms - 65

<!-- Original message ID: 975246f5-e211-4890-8f63-36387c23d9e2 -->

### 103. ChatGPT response — 2026-12-21 12:25:33 BDT

এবার Docker logs থেকে আসল সমস্যাটা পাওয়া গেছে। **Temperature Service বা MongoDB-তে সমস্যা হয়নি। Zod Validation-এই request reject হচ্ছে।**

Log-এ স্পষ্ট দেখা যাচ্ছে:

```text
path: ["truckId"]
message: "Invalid MongoDB ObjectId"

path: ["shipmentId"]
message: "Invalid MongoDB ObjectId"
```

অর্থাৎ Postman-এর `truckId` এবং `shipmentId` সঠিক MongoDB ObjectId নয়।

## Step 1: সঠিক ID সংগ্রহ করো

Postman-এ এই GET request পাঠাও:

```http
GET http://localhost:5000/api/shipments
```

তোমার নির্বাচিত Shipment-এর response থেকে সংগ্রহ করো:

- Shipment-এর `_id`
- `allocations` array-এর মধ্যে বর্তমানে allocated truck-এর `truckId`

ObjectId দেখতে সাধারণত এমন হয়:

```text
6b26813fa94dfe9779375032
```

এটি ২৪টি hexadecimal character-এর ID।

**Shipment Number বা Truck Number ব্যবহার করবে না।** যেমন `SHP-001` বা `TRK-001` নয়।

## Step 2: Correct POST Request

URL:

```http
POST http://localhost:5000/api/temperature/readings
```

Body → raw → JSON:

```json
{
  "truckId": "ACTUAL_24_CHARACTER_TRUCK_OBJECT_ID",
  "shipmentId": "ACTUAL_24_CHARACTER_SHIPMENT_OBJECT_ID",
  "temperatureCelsius": 5,
  "source": "MANUAL"
}
```

`5°C` শুধু তখনই ব্যবহার করবে যখন shipment-এর required range-এর মধ্যে 5°C পড়ে।

## আরও একটি ছোট সমস্যা

Logs-এ এই ভুল URL-টিও দেখা যাচ্ছে:

```text
GET /api/temperature/readings**?utm_source=chatgpt.com
```

এখানে অতিরিক্ত `**?utm_source=chatgpt.com` রয়েছে। সঠিক URL হবে:

```text
http://localhost:5000/api/temperature/readings
```

## একটি Backend improvement প্রয়োজন

Zod validation failure-এর জন্য বর্তমানে তোমার API `500 Internal Server Error` দিচ্ছে। এটি `400 Bad Request` হওয়া উচিত। Global error handler-এ ZodError handling-ও ঠিক করব।

**এখন প্রথমে Shipment GET response থেকে প্রকৃত `_id` এবং allocated `truckId` সংগ্রহ করে POST করো।** সফল না হলে request body এবং response পাঠাও। Docker rebuild এখন প্রয়োজন নেই।

<!-- Original message ID: eaae47b8-3b87-4381-acf8-38314489520e -->

### 104. User prompt / input — 2026-12-21 12:29:36 BDT

{
    "success": true,
    "message": "Temperature deviation detected. Alert and emergency processing completed.",
    "data": {
        "reading": {
            "truckId": {
                "currentLocation": {
                    "hubId": "DHAKA",
                    "latitude": 3,
                    "longitude": 2
                },
                "_id": "6b255c64dc70937acb8aae45",
                "truckNumber": "TRK-RESCUE-001",
                "status": "MAINTENANCE"
            },
            "shipmentId": {
                "_id": "6b26790fa94dfe9779375026",
                "shipmentNumber": "SHP-LEDGER-TEST-001",
                "customerName": "Reservation Ledger Test",
                "cargoType": "Frozen Food",
                "status": "DISRUPTED"
            },
            "temperatureCelsius": 5,
            "minAllowedCelsius": -25,
            "maxAllowedCelsius": -15,
            "condition": "ABOVE_RANGE",
            "source": "MANUAL",
            "recordedAt": "2026-12-21T06:29:16.431Z",
            "_id": "6b28c73c96ff43a48b88be11",
            "createdAt": "2026-12-21T06:29:16.549Z",
            "updatedAt": "2026-12-21T06:29:16.549Z"
        },
        "alert": {
            "_id": "6b28c73c07b11113b900f7cf",
            "readingId": "6b28c73c96ff43a48b88be11",
            "condition": "ABOVE_RANGE",
            "createdAt": "2026-12-21T06:29:16.749Z",
            "deviationCelsius": 20,
            "maxAllowedCelsius": -15,
            "message": "Temperature is 20.00°C above the allowed maximum. Current: 5°C, Maximum: -15°C.",
            "minAllowedCelsius": -25,
            "shipmentId": "6b26790fa94dfe9779375026",
            "status": "OPEN",
            "temperatureCelsius": 5,
            "triggeredAt": "2026-12-21T06:29:16.431Z",
            "truckId": "6b255c64dc70937acb8aae45",
            "updatedAt": "2026-12-21T06:29:16.749Z"
        },
        "emergency": {
            "shipmentId": "6b26790fa94dfe9779375026",
            "affectedTrucks": [
                {
                    "truckId": "6b255c64dc70937acb8aae45",
                    "truckNumber": "TRK-RESCUE-001",
                    "palletCount": 5
                }
            ],
            "reason": "TEMPERATURE_DEVIATION",
            "severity": "HIGH",
            "status": "REPORTED",
            "description": "Automatic temperature deviation detected for truck TRK-RESCUE-001. Condition: ABOVE_RANGE. Actual temperature: 5°C. Allowed temperature range: -25°C to -15°C. Temperature deviation: 20.00°C. Immediate operational review is required.",
            "reportedBy": "TEMPERATURE_MONITORING_SYSTEM",
            "resolvedAt": null,
            "resolutionNotes": null,
            "physicalTransferConfirmedAt": null,
            "physicalTransferConfirmedBy": null,
            "physicalTransferReference": null,
            "physicalTransferNotes": null,
            "_id": "6b28c73c96ff43a48b88be12",
            "createdAt": "2026-12-21T06:29:16.954Z",
            "updatedAt": "2026-12-21T06:29:16.954Z"
        },
        "emergencyCreated": true,
        "message": "Temperature deviation detected. Alert and emergency processing completed.",
        "temperatureStatus": "ABOVE_RANGE"
    }
}

<!-- Original message ID: bc00977f-6e74-476e-8d1c-67d7ca49d36f -->

### 105. ChatGPT response — 2026-12-21 12:29:48 BDT

চমৎকার! <badge color="success">Temperature API সফল</badge>

তোমার Response দেখে নিশ্চিত হলাম, Temperature Monitoring-এর তিনটি গুরুত্বপূর্ণ অংশ একসঙ্গে কাজ করেছে।

## Test Result

<box border radius="lg" padding={3} gap={3}>
  <row align="center" justify="between">
    **Temperature Reading**
    <badge color="danger">ABOVE_RANGE</badge>
  </row>
  <title size="2xl" color="danger" tabularNums>5°C</title>
  <text color="secondary" size="xs">Frozen cargo-এর allowed range: −25°C থেকে −15°C</text>
  <divider color="subtle"/>
  <row justify="between">
    **Temperature Deviation**
    **20°C**
  </row>
  <row justify="between">
    **Temperature Alert**
    <badge color="danger">OPEN</badge>
  </row>
  <row justify="between">
    **Emergency**
    <badge color="warning">REPORTED</badge>
  </row>
  <row justify="between">
    **Emergency Created**
    <badge color="success">TRUE</badge>
  </row>
  <divider color="subtle"/>
  <text color="success" weight="semibold" size="sm">All three records were created successfully.</text>
</box>

একটি গুরুত্বপূর্ণ বিষয়: `5°C` Frozen shipment-এর জন্য স্বাভাবিক নয়। কারণ সর্বোচ্চ অনুমোদিত temperature হলো `−15°C`। তাই Backend সঠিকভাবে `ABOVE_RANGE` শনাক্ত করেছে।

আর Truck `MAINTENANCE` হলেও reading গ্রহণ হয়েছে, কারণ সেটি এখনো Shipment-এ allocated। Breakdown অবস্থাতেও cargo temperature monitoring চালু রাখা যায়।

## Step 16: Alert Acknowledge Test

এবার Postman-এ এই request পাঠাও।

**Method:** `PATCH`

```http
http://localhost:5000/api/temperature/alerts/6b28c73c07b11113b900f7cf/acknowledge
```

Body → raw → JSON:

```json
{
  "acknowledgedBy": "Operations Dispatcher"
}
```

Expected status:

<badge color="warning" size="lg">ACKNOWLEDGED</badge>

এতে Dispatcher alert গ্রহণ করেছে বলে রেকর্ড হবে।

**এখন এই request পাঠিয়ে response জানাও।** এরপর একটি স্বাভাবিক Frozen temperature reading (`-20°C`) দিয়ে Alert Resolve পরীক্ষা করব।

মনে রেখো, Alert Resolve এবং Emergency Resolve আলাদা workflow।

<!-- Original message ID: c283f2eb-ca83-468b-9c11-be488ba90e25 -->

### 106. User prompt / input — 2026-12-21 12:31:44 BDT

{
    "success": true,
    "message": "Temperature alert acknowledged successfully",
    "data": {
        "_id": "6b28c73c07b11113b900f7cf",
        "readingId": "6b28c73c96ff43a48b88be11",
        "condition": "ABOVE_RANGE",
        "createdAt": "2026-12-21T06:29:16.749Z",
        "deviationCelsius": 20,
        "maxAllowedCelsius": -15,
        "message": "Temperature is 20.00°C above the allowed maximum. Current: 5°C, Maximum: -15°C.",
        "minAllowedCelsius": -25,
        "shipmentId": {
            "_id": "6b26790fa94dfe9779375026",
            "shipmentNumber": "SHP-LEDGER-TEST-001",
            "customerName": "Reservation Ledger Test",
            "cargoType": "Frozen Food",
            "status": "DISRUPTED"
        },
        "status": "ACKNOWLEDGED",
        "temperatureCelsius": 5,
        "triggeredAt": "2026-12-21T06:29:16.431Z",
        "truckId": {
            "currentLocation": {
                "hubId": "DHAKA",
                "latitude": 3,
                "longitude": 2
            },
            "_id": "6b255c64dc70937acb8aae45",
            "truckNumber": "TRK-RESCUE-001",
            "status": "MAINTENANCE"
        },
        "updatedAt": "2026-12-21T06:31:30.867Z",
        "acknowledgedAt": "2026-12-21T06:31:30.806Z",
        "acknowledgedBy": "Operations Dispatcher"
    }
}

<!-- Original message ID: b302eb46-5a7c-4a8d-a326-7d9260e4e2b9 -->

### 107. ChatGPT response — 2026-12-21 12:31:45 BDT

সফল হয়েছে! <badge color="success">ACKNOWLEDGED</badge>

Response অনুযায়ী:
- Alert ID: `6b28c73c07b11113b900f7cf`
- Status: `ACKNOWLEDGED`
- Acknowledged By: `Operations Dispatcher`
- Shipment: `SHP-LEDGER-TEST-001`

এবার **Step 17: Normal Temperature Reading Test** করব।

### ১. নতুন Temperature Reading তৈরি করো

**POST**

```http
http://localhost:5000/api/temperature/readings
```

Body:

```json
{
  "truckId": "6b255c64dc70937acb8aae45",
  "shipmentId": "6b26790fa94dfe9779375026",
  "temperatureCelsius": -20,
  "source": "MANUAL"
}
```

এখানে `-20°C` Frozen shipment-এর allowed range `-25°C` থেকে `-15°C`-এর মধ্যে।

Expected result:

```json
{
  "temperatureStatus": "NORMAL",
  "alert": null,
  "emergency": null,
  "emergencyCreated": false
}
```

### ২. এরপর Alert Resolve করব

Normal reading সফল হলে এই request পাঠাবে:

**PATCH**

```http
http://localhost:5000/api/temperature/alerts/6b28c73c07b11113b900f7cf/resolve
```

Body:

```json
{
  "resolvedBy": "Operations Dispatcher",
  "resolutionNotes": "Temperature returned to the required frozen range after corrective monitoring."
}
```

Expected Alert status:

<badge color="success" size="lg">RESOLVED</badge>

**একটি বিষয় মনে রাখবে:** Alert `RESOLVED` হলেও সংশ্লিষ্ট Emergency এখনো `REPORTED` এবং Shipment `DISRUPTED` থাকবে। Emergency resolution-এর জন্য আলাদা Rescue ও Physical Transfer workflow প্রয়োজন।

আগে Normal Reading-এর response পাঠাও।

<!-- Original message ID: 0063ec47-b5ad-4b7c-bd14-c6a1f9833c6c -->

### 108. User prompt / input — 2026-12-21 12:34:40 BDT

{
    "success": true,
    "message": "Temperature alert resolved successfully",
    "data": {
        "_id": "6b28c73c07b11113b900f7cf",
        "readingId": "6b28c73c96ff43a48b88be11",
        "condition": "ABOVE_RANGE",
        "createdAt": "2026-12-21T06:29:16.749Z",
        "deviationCelsius": 20,
        "maxAllowedCelsius": -15,
        "message": "Temperature is 20.00°C above the allowed maximum. Current: 5°C, Maximum: -15°C.",
        "minAllowedCelsius": -25,
        "shipmentId": {
            "_id": "6b26790fa94dfe9779375026",
            "shipmentNumber": "SHP-LEDGER-TEST-001",
            "customerName": "Reservation Ledger Test",
            "cargoType": "Frozen Food",
            "status": "DISRUPTED"
        },
        "status": "RESOLVED",
        "temperatureCelsius": 5,
        "triggeredAt": "2026-12-21T06:29:16.431Z",
        "truckId": {
            "currentLocation": {
                "hubId": "DHAKA",
                "latitude": 3,
                "longitude": 2
            },
            "_id": "6b255c64dc70937acb8aae45",
            "truckNumber": "TRK-RESCUE-001",
            "status": "MAINTENANCE"
        },
        "updatedAt": "2026-12-21T06:34:27.572Z",
        "acknowledgedAt": "2026-12-21T06:31:30.806Z",
        "acknowledgedBy": "Operations Dispatcher",
        "resolutionNotes": "Temperature returned to the required frozen range after corrective monitoring.",
        "resolvedAt": "2026-12-21T06:34:27.570Z",
        "resolvedBy": "Operations Dispatcher"
    }
}

<!-- Original message ID: b0ce68e1-4c24-4b36-a916-6af802915a1b -->

### 109. ChatGPT response — 2026-12-21 12:34:45 BDT

চমৎকার! <badge color="success">Temperature Alert RESOLVED</badge>

তোমার Alert workflow সফলভাবে কাজ করেছে।

## Test Results

| Operation | Result |
|---|---|
| Temperature Reading | <badge color="success">SUCCESS</badge> |
| Automatic Alert | <badge color="success">CREATED</badge> |
| Acknowledge Alert | <badge color="success">SUCCESS</badge> |
| Normal Reading Check | <badge color="success">PASSED</badge> |
| Resolve Alert | <badge color="success">SUCCESS</badge> |

### একটি বিষয় খেয়াল করো

Resolved response-এ এখনো `temperatureCelsius: 5` দেখাচ্ছে। এটি ঠিক আছে।

কারণ Alert-এর মধ্যে original deviation reading সংরক্ষিত থাকে। নতুন `-20°C` reading আলাদা Temperature Reading record হিসেবে save হয়েছে। পুরোনো Alert history পরিবর্তন করা হয়নি।

## Step 18: Verify Temperature History

এবার Postman-এ এই GET request পাঠাও:

**GET**

```http
http://localhost:5000/api/temperature/readings?shipmentId=6b26790fa94dfe9779375026&page=1&limit=10
```

এখানে দুটি reading থাকার কথা:

- `5°C` → `ABOVE_RANGE`
- `-20°C` → `NORMAL`

এরপর Alert history যাচাই করো:

**GET**

```http
http://localhost:5000/api/temperature/alerts?shipmentId=6b26790fa94dfe9779375026
```

এখানে Alert status `RESOLVED` দেখতে পাবে।

<text color="warning" weight="medium" size="sm">মনে রাখবে:</text> Temperature Alert resolve হয়েছে, কিন্তু সংশ্লিষ্ট Emergency এখনো `REPORTED` এবং Shipment `DISRUPTED` থাকতে পারে। Alert resolve মানেই Emergency resolve নয়।

এই দুটি GET request-এর result পাঠাও। এরপর Temperature Dashboard ও Monitoring UI তৈরি শুরু করব।

<!-- Original message ID: e4315d97-7554-4b6a-9463-3c8e58f6d28a -->

### 110. User prompt / input — 2026-12-21 12:37:11 BDT

{
    "success": true,
    "message": "Temperature readings retrieved successfully",
    "data": [
        {
            "_id": "6b28c7fc96ff43a48b88be14",
            "truckId": {
                "currentLocation": {
                    "hubId": "DHAKA",
                    "latitude": 3,
                    "longitude": 2
                },
                "_id": "6b255c64dc70937acb8aae45",
                "truckNumber": "TRK-RESCUE-001",
                "status": "MAINTENANCE"
            },
            "shipmentId": {
                "_id": "6b26790fa94dfe9779375026",
                "shipmentNumber": "SHP-LEDGER-TEST-001",
                "customerName": "Reservation Ledger Test",
                "cargoType": "Frozen Food",
                "status": "DISRUPTED"
            },
            "temperatureCelsius": -20,
            "minAllowedCelsius": -25,
            "maxAllowedCelsius": -15,
            "condition": "NORMAL",
            "source": "MANUAL",
            "recordedAt": "2026-12-21T06:32:28.630Z",
            "createdAt": "2026-12-21T06:32:28.654Z",
            "updatedAt": "2026-12-21T06:32:28.654Z"
        },
        {
            "_id": "6b28c73c96ff43a48b88be11",
            "truckId": {
                "currentLocation": {
                    "hubId": "DHAKA",
                    "latitude": 3,
                    "longitude": 2
                },
                "_id": "6b255c64dc70937acb8aae45",
                "truckNumber": "TRK-RESCUE-001",
                "status": "MAINTENANCE"
            },
            "shipmentId": {
                "_id": "6b26790fa94dfe9779375026",
                "shipmentNumber": "SHP-LEDGER-TEST-001",
                "customerName": "Reservation Ledger Test",
                "cargoType": "Frozen Food",
                "status": "DISRUPTED"
            },
            "temperatureCelsius": 5,
            "minAllowedCelsius": -25,
            "maxAllowedCelsius": -15,
            "condition": "ABOVE_RANGE",
            "source": "MANUAL",
            "recordedAt": "2026-12-21T06:29:16.431Z",
            "createdAt": "2026-12-21T06:29:16.549Z",
            "updatedAt": "2026-12-21T06:29:16.549Z"
        }
    ],
    "pagination": {
        "total": 2,
        "page": 1,
        "limit": 10,
        "totalPages": 1
    }
}
{
    "success": true,
    "message": "Temperature alerts retrieved successfully",
    "data": [
        {
            "_id": "6b28c73c07b11113b900f7cf",
            "readingId": {
                "_id": "6b28c73c96ff43a48b88be11",
                "temperatureCelsius": 5,
                "condition": "ABOVE_RANGE",
                "source": "MANUAL",
                "recordedAt": "2026-12-21T06:29:16.431Z"
            },
            "condition": "ABOVE_RANGE",
            "createdAt": "2026-12-21T06:29:16.749Z",
            "deviationCelsius": 20,
            "maxAllowedCelsius": -15,
            "message": "Temperature is 20.00°C above the allowed maximum. Current: 5°C, Maximum: -15°C.",
            "minAllowedCelsius": -25,
            "shipmentId": {
                "_id": "6b26790fa94dfe9779375026",
                "shipmentNumber": "SHP-LEDGER-TEST-001",
                "customerName": "Reservation Ledger Test",
                "cargoType": "Frozen Food",
                "status": "DISRUPTED"
            },
            "status": "RESOLVED",
            "temperatureCelsius": 5,
            "triggeredAt": "2026-12-21T06:29:16.431Z",
            "truckId": {
                "currentLocation": {
                    "hubId": "DHAKA",
                    "latitude": 3,
                    "longitude": 2
                },
                "_id": "6b255c64dc70937acb8aae45",
                "truckNumber": "TRK-RESCUE-001",
                "status": "MAINTENANCE"
            },
            "updatedAt": "2026-12-21T06:34:27.572Z",
            "acknowledgedAt": "2026-12-21T06:31:30.806Z",
            "acknowledgedBy": "Operations Dispatcher",
            "resolutionNotes": "Temperature returned to the required frozen range after corrective monitoring.",
            "resolvedAt": "2026-12-21T06:34:27.570Z",
            "resolvedBy": "Operations Dispatcher"
        }
    ],
    "pagination": {
        "total": 1,
        "page": 1,
        "limit": 10,
        "totalPages": 1
    }
}

<!-- Original message ID: 25045416-73e8-4193-aae6-822012e75aa2 -->

### 111. ChatGPT response — 2026-12-21 12:37:19 BDT

দারুণ! তোমার Temperature Monitoring Backend-এর প্রথম API tests সফল হয়েছে। দুইটি Reading এবং একটি Alert সঠিকভাবে database-এ সংরক্ষিত হয়েছে।

## Test Summary

<box border radius="lg" padding={3} gap={3}>
  <row justify="between" align="center">
    **Temperature Readings**
    <badge color="success">2 Records</badge>
  </row>
  <row justify="between">
    `5°C`
    <badge color="danger">ABOVE_RANGE</badge>
  </row>
  <row justify="between">
    `−20°C`
    <badge color="success">NORMAL</badge>
  </row>
  <divider color="subtle"/>
  <row justify="between" align="center">
    **Temperature Alert**
    <badge color="success">RESOLVED</badge>
  </row>
  <row justify="between">
    Acknowledgement
    <badge color="success">PASSED</badge>
  </row>
  <row justify="between">
    Resolution
    <badge color="success">PASSED</badge>
  </row>
</box>

একটি বিষয় মনে রাখবে: Temperature Alert `RESOLVED` হয়েছে, কিন্তু Emergency এখনো আলাদাভাবে resolve করতে হবে। Shipment-ও তাই `DISRUPTED` রয়েছে। এটি আমাদের existing workflow অনুযায়ী সঠিক।

# এবার Frontend Development শুরু

আমরা তৈরি করব:

1. Temperature Monitoring Dashboard
2. Temperature Reading History
3. Temperature Alert Management
4. Alert Details Drawer
5. Acknowledge / Resolve actions
6. Temperature Charts ও Statistics

আগের মতোই Redux Toolkit + RTK Query ব্যবহার করব।

## Step 19: Temperature Types

নতুন ফাইল তৈরি করো:

`apps/web/src/redux/types/temperature.types.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" editable>
export type TemperatureCondition =
  | "NORMAL"
  | "BELOW_RANGE"
  | "ABOVE_RANGE";

export type TemperatureReadingSource =
  | "SIMULATED"
  | "SENSOR"
  | "MANUAL";

export type TemperatureAlertStatus =
  | "OPEN"
  | "ACKNOWLEDGED"
  | "RESOLVED";

// =========================================
// POPULATED TRUCK SUMMARY
// =========================================

export interface TemperatureTruckSummary {
  _id: string;
  truckNumber: string;
  status: string;

  currentLocation?: {
    hubId: string;
    latitude?: number;
    longitude?: number;
  };
}

// =========================================
// POPULATED SHIPMENT SUMMARY
// =========================================

export interface TemperatureShipmentSummary {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  cargoType: string;
  status: string;
}

// =========================================
// POPULATED READING SUMMARY
// =========================================

export interface TemperatureReadingSummary {
  _id: string;
  temperatureCelsius: number;
  condition: TemperatureCondition;
  source: TemperatureReadingSource;
  recordedAt: string;
}

// =========================================
// TEMPERATURE READING
// =========================================

export interface TemperatureReading {
  _id: string;

  truckId: string | TemperatureTruckSummary;

  shipmentId: string | TemperatureShipmentSummary;

  temperatureCelsius: number;

  minAllowedCelsius: number;
  maxAllowedCelsius: number;

  condition: TemperatureCondition;

  source: TemperatureReadingSource;

  sensorId?: string;

  recordedAt: string;

  createdAt: string;
  updatedAt: string;
}

// =========================================
// TEMPERATURE ALERT
// =========================================

export interface TemperatureAlert {
  _id: string;

  readingId: string | TemperatureReadingSummary;

  truckId: string | TemperatureTruckSummary;

  shipmentId: string | TemperatureShipmentSummary;

  condition: TemperatureCondition;

  temperatureCelsius: number;

  minAllowedCelsius: number;
  maxAllowedCelsius: number;

  deviationCelsius: number;

  message: string;

  status: TemperatureAlertStatus;

  triggeredAt: string;

  acknowledgedBy?: string;
  acknowledgedAt?: string;

  resolvedBy?: string;
  resolvedAt?: string;

  resolutionNotes?: string;

  createdAt: string;
  updatedAt: string;
}

// =========================================
// CREATE TEMPERATURE READING REQUEST
// =========================================

export interface CreateTemperatureReadingRequest {
  truckId: string;
  shipmentId: string;

  temperatureCelsius: number;

  source?: TemperatureReadingSource;

  sensorId?: string;

  recordedAt?: string;
}

// =========================================
// ACKNOWLEDGE ALERT REQUEST
// =========================================

export interface AcknowledgeTemperatureAlertRequest {
  acknowledgedBy: string;
}

// =========================================
// RESOLVE ALERT REQUEST
// =========================================

export interface ResolveTemperatureAlertRequest {
  resolvedBy: string;
  resolutionNotes: string;
}

// =========================================
// QUERY PARAMETERS
// =========================================

export interface GetTemperatureReadingsParams {
  page?: number;
  limit?: number;

  truckId?: string;
  shipmentId?: string;

  condition?: TemperatureCondition;

  source?: TemperatureReadingSource;

  startDate?: string;
  endDate?: string;
}

export interface GetTemperatureAlertsParams {
  page?: number;
  limit?: number;

  truckId?: string;
  shipmentId?: string;

  condition?: "BELOW_RANGE" | "ABOVE_RANGE";

  status?: TemperatureAlertStatus;

  startDate?: string;
  endDate?: string;
}

// =========================================
// PAGINATION
// =========================================

export interface TemperaturePagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// =========================================
// READING LIST RESULT
// =========================================

export interface TemperatureReadingListResult {
  readings: TemperatureReading[];
  pagination: TemperaturePagination;
}

// =========================================
// ALERT LIST RESULT
// =========================================

export interface TemperatureAlertListResult {
  alerts: TemperatureAlert[];
  pagination: TemperaturePagination;
}

// =========================================
// EMERGENCY SUMMARY
// =========================================

export interface TemperatureEmergencySummary {
  _id: string;
  shipmentId: string;
  reason: string;
  severity: string;
  status: string;
  description: string;
  reportedBy: string;
  createdAt: string;
}

// =========================================
// CREATE READING RESULT
// =========================================

export interface CreateTemperatureReadingResult {
  reading: TemperatureReading;

  alert: TemperatureAlert | null;

  emergency: TemperatureEmergencySummary | null;

  emergencyCreated: boolean;

  message: string;

  temperatureStatus: TemperatureCondition;
}

// =========================================
// API RESPONSE TYPES
// =========================================

export interface TemperatureApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedTemperatureApiResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: TemperaturePagination;
}
</CodeBlock>

**কাজ শেষ হলে `done` বলো।** এরপর `temperatureApi.ts` তৈরি করব, যেখানে RTK Query দিয়ে সব ছয়টি Backend endpoint connect করব।

<!-- Original message ID: c5199ab9-d3c1-424e-8e56-357f4f5afaac -->

### 112. User prompt / input — 2026-12-21 12:39:35 BDT

done

<!-- Original message ID: e97a782d-9075-4d1e-852f-7492701434be -->

### 113. ChatGPT response — 2026-12-21 12:39:42 BDT

ভালো। এবার তৈরি করব **Temperature RTK Query API**।

তবে API তৈরি করার আগে তোমার `baseApi.ts` ফাইলটি দেখতে হবে। কারণ Temperature Reading ও Alert-এর জন্য RTK Query cache tags যুক্ত করব, যাতে নতুন Reading তৈরি, Alert acknowledge বা resolve করার পর data automatically refresh হয়।

এই ফাইলটির সম্পূর্ণ কোড পাঠাও:

`apps/web/src/redux/api/baseApi.ts`

এরপর তোমার existing Redux architecture-এর সঙ্গে মিলিয়ে সম্পূর্ণ `temperatureApi.ts` দেব।

<!-- Original message ID: f697bf80-d153-4e19-8af5-b170a65ed83b -->

### 114. User prompt / input — 2026-12-21 12:40:23 BDT

import {
  createApi,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: fetchBaseQuery({
    baseUrl:
      import.meta.env.VITE_API_BASE_URL ??
      "http://localhost:5000/api",
  }),

  tagTypes: [
    "Dashboard",
    "Shipments",
    "Trucks",
    "Emergencies",
    "RescuePlans",
    "AuditLogs",
  ],

  endpoints: (builder) => ({
    getApiHealth: builder.query<unknown, void>({
      query: () => "/health",
    }),
  }),
});

export const {
  useGetApiHealthQuery,
} = baseApi;

<!-- Original message ID: c9ad118c-3714-49d2-a6a6-e770c2e2fba6 -->

### 115. ChatGPT response — 2026-12-21 12:40:25 BDT

তোমার `baseApi.ts` structure ঠিক আছে। Temperature Module-এর জন্য শুধু দুটি নতুন cache tag যোগ করতে হবে।

প্রথমে এই ফাইলটি update করো।

**ফাইল:** `apps/web/src/redux/api/baseApi.ts`

সম্পূর্ণ updated code:

<CodeBlock language="typescript" editable>
import {
  createApi,
  fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: fetchBaseQuery({
    baseUrl:
      import.meta.env.VITE_API_BASE_URL ??
      "http://localhost:5000/api",
  }),

  tagTypes: [
    "Dashboard",
    "Shipments",
    "Trucks",
    "Emergencies",
    "RescuePlans",
    "AuditLogs",

    // Temperature Monitoring
    "TemperatureReadings",
    "TemperatureAlerts",
  ],

  endpoints: (builder) => ({
    getApiHealth: builder.query<unknown, void>({
      query: () => "/health",
    }),
  }),
});

export const {
  useGetApiHealthQuery,
} = baseApi;
</CodeBlock>

এখানে দুটি tag যুক্ত হয়েছে:

- `TemperatureReadings`
- `TemperatureAlerts`

এগুলো ব্যবহার করে Reading তৈরি হলে readings ও alerts cache refresh করতে পারব। একইভাবে Alert acknowledge বা resolve হলেও সংশ্লিষ্ট data refresh হবে।

ফাইলটি save করে `done` বলো। এরপর সম্পূর্ণ `temperatureApi.ts` তৈরি করব।

<!-- Original message ID: 9b992952-ef31-456f-8ab7-6e0f9c40c768 -->

### 116. User prompt / input — 2026-12-21 12:40:52 BDT

done

<!-- Original message ID: 7a522f05-d129-4afa-9e19-58a589a1bc3c -->

### 117. ChatGPT response — 2026-12-21 12:40:56 BDT

ভালো। এবার তৈরি করব **Temperature RTK Query API**। এই API দিয়ে Backend-এর ৬টি endpoint Frontend-এর সঙ্গে connect হবে।

## Step 20: Temperature API

ফাইল তৈরি করো:

`apps/web/src/redux/api/temperatureApi.ts`

সম্পূর্ণ কোড:

<CodeBlock language="typescript" editable>
import { baseApi } from "./baseApi";

import type {
  TemperatureReading,
  TemperatureAlert,
  TemperatureApiResponse,
  CreateTemperatureReadingRequest,
  CreateTemperatureReadingResult,
  AcknowledgeTemperatureAlertRequest,
  ResolveTemperatureAlertRequest,
  GetTemperatureReadingsParams,
  GetTemperatureAlertsParams,
  TemperatureReadingListResult,
  TemperatureAlertListResult,
  PaginatedTemperatureApiResponse,
} from "../types/temperature.types";

export const temperatureApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // =========================================
    // GET: ALL TEMPERATURE READINGS
    // =========================================
    getTemperatureReadings: builder.query<
      TemperatureReadingListResult,
      GetTemperatureReadingsParams | void
    >({
      query: (params) => ({
        url: "/temperature/readings",
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedTemperatureApiResponse<TemperatureReading>
      ): TemperatureReadingListResult => ({
        readings: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.readings.map((reading) => ({
                type: "TemperatureReadings" as const,
                id: reading._id,
              })),
              {
                type: "TemperatureReadings" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "TemperatureReadings" as const,
                id: "LIST",
              },
            ],
    }),

    // =========================================
    // GET: ALL TEMPERATURE ALERTS
    // =========================================
    getTemperatureAlerts: builder.query<
      TemperatureAlertListResult,
      GetTemperatureAlertsParams | void
    >({
      query: (params) => ({
        url: "/temperature/alerts",
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedTemperatureApiResponse<TemperatureAlert>
      ): TemperatureAlertListResult => ({
        alerts: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.alerts.map((alert) => ({
                type: "TemperatureAlerts" as const,
                id: alert._id,
              })),
              {
                type: "TemperatureAlerts" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "TemperatureAlerts" as const,
                id: "LIST",
              },
            ],
    }),

    // =========================================
    // GET: SINGLE TEMPERATURE ALERT
    // =========================================
    getTemperatureAlertById: builder.query<
      TemperatureAlert,
      string
    >({
      query: (id) => ({
        url: `/temperature/alerts/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: TemperatureApiResponse<TemperatureAlert>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "TemperatureAlerts",
          id,
        },
      ],
    }),

    // =========================================
    // POST: CREATE TEMPERATURE READING
    // =========================================
    createTemperatureReading: builder.mutation<
      CreateTemperatureReadingResult,
      CreateTemperatureReadingRequest
    >({
      query: (body) => ({
        url: "/temperature/readings",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: TemperatureApiResponse<CreateTemperatureReadingResult>
      ) => response.data,

      invalidatesTags: [
        {
          type: "TemperatureReadings",
          id: "LIST",
        },
        {
          type: "TemperatureAlerts",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
        {
          type: "Shipments",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // =========================================
    // PATCH: ACKNOWLEDGE TEMPERATURE ALERT
    // =========================================
    acknowledgeTemperatureAlert: builder.mutation<
      TemperatureAlert,
      {
        id: string;
        body: AcknowledgeTemperatureAlertRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/temperature/alerts/${id}/acknowledge`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: TemperatureApiResponse<TemperatureAlert>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "TemperatureAlerts",
          id: arg.id,
        },
        {
          type: "TemperatureAlerts",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // =========================================
    // PATCH: RESOLVE TEMPERATURE ALERT
    // =========================================
    resolveTemperatureAlert: builder.mutation<
      TemperatureAlert,
      {
        id: string;
        body: ResolveTemperatureAlertRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/temperature/alerts/${id}/resolve`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: TemperatureApiResponse<TemperatureAlert>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "TemperatureAlerts",
          id: arg.id,
        },
        {
          type: "TemperatureAlerts",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),
  }),

  overrideExisting: false,
});

// =========================================
// EXPORT GENERATED HOOKS
// =========================================

export const {
  useGetTemperatureReadingsQuery,
  useGetTemperatureAlertsQuery,
  useGetTemperatureAlertByIdQuery,
  useCreateTemperatureReadingMutation,
  useAcknowledgeTemperatureAlertMutation,
  useResolveTemperatureAlertMutation,
} = temperatureApi;
</CodeBlock>

### এই API-তে কী থাকছে?

| Hook | কাজ |
|---|---|
| `useGetTemperatureReadingsQuery` | Reading history |
| `useGetTemperatureAlertsQuery` | Alert list |
| `useGetTemperatureAlertByIdQuery` | Alert details |
| `useCreateTemperatureReadingMutation` | নতুন reading |
| `useAcknowledgeTemperatureAlertMutation` | Alert acknowledge |
| `useResolveTemperatureAlertMutation` | Alert resolve |

RTK Query cache invalidation-ও যুক্ত করা হয়েছে। ফলে কোনো reading তৈরি বা alert update হলে সংশ্লিষ্ট list refresh হবে।

ফাইলটি তৈরি করে `done` বলো। এরপর Temperature Monitoring-এর utility functions তৈরি করব।

<!-- Original message ID: 1bfbf93e-a072-4448-8595-8d424bc784f4 -->

### 118. User prompt / input — 2026-12-21 12:41:41 BDT

done

<!-- Original message ID: d31fd995-0e3b-4d7c-9b44-0340f017a28f -->

### 119. ChatGPT response — 2026-12-21 12:41:43 BDT

ভালো। এবার তৈরি করব **Temperature Monitoring Utility Functions**। এগুলো Frontend-এর Dashboard, Reading History, Alert Table এবং Details Drawer-এ ব্যবহার করব।

## Step 21: Temperature Utils

নতুন ফাইল তৈরি করো:

`apps/web/src/utils/temperature.utils.ts`

সম্পূর্ণ কোড:

<CodeBlock language="typescript" editable>
import type {
  TemperatureCondition,
  TemperatureReadingSource,
  TemperatureAlertStatus,
  TemperatureAlert,
} from "../redux/types/temperature.types";

// =========================================
// TEMPERATURE CONDITION LABELS
// =========================================

export const temperatureConditionLabels: Record<
  TemperatureCondition,
  string
> = {
  NORMAL: "Normal",
  BELOW_RANGE: "Below Range",
  ABOVE_RANGE: "Above Range",
};

// =========================================
// TEMPERATURE CONDITION STYLES
// =========================================

export const temperatureConditionStyles: Record<
  TemperatureCondition,
  string
> = {
  NORMAL:
    "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",

  BELOW_RANGE:
    "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200",

  ABOVE_RANGE:
    "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
};

// =========================================
// TEMPERATURE ALERT STATUS LABELS
// =========================================

export const temperatureAlertStatusLabels: Record<
  TemperatureAlertStatus,
  string
> = {
  OPEN: "Open",
  ACKNOWLEDGED: "Acknowledged",
  RESOLVED: "Resolved",
};

// =========================================
// TEMPERATURE ALERT STATUS STYLES
// =========================================

export const temperatureAlertStatusStyles: Record<
  TemperatureAlertStatus,
  string
> = {
  OPEN:
    "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",

  ACKNOWLEDGED:
    "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",

  RESOLVED:
    "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
};

// =========================================
// TEMPERATURE SOURCE LABELS
// =========================================

export const temperatureSourceLabels: Record<
  TemperatureReadingSource,
  string
> = {
  SIMULATED: "Simulated",
  SENSOR: "Physical Sensor",
  MANUAL: "Manual",
};

// =========================================
// FORMAT TEMPERATURE
// =========================================

export const formatTemperature = (
  temperature: number,
  fractionDigits = 1
): string => {
  if (!Number.isFinite(temperature)) {
    return "N/A";
  }

  return `${temperature.toFixed(fractionDigits)}°C`;
};

// =========================================
// FORMAT TEMPERATURE RANGE
// =========================================

export const formatTemperatureRange = (
  minCelsius: number,
  maxCelsius: number
): string => {
  if (
    !Number.isFinite(minCelsius) ||
    !Number.isFinite(maxCelsius)
  ) {
    return "N/A";
  }

  return `${formatTemperature(minCelsius)} to ${formatTemperature(
    maxCelsius
  )}`;
};

// =========================================
// FORMAT DEVIATION
// =========================================

export const formatTemperatureDeviation = (
  deviation: number
): string => {
  if (!Number.isFinite(deviation)) {
    return "N/A";
  }

  return `${deviation.toFixed(2)}°C`;
};

// =========================================
// GET TEMPERATURE CONDITION LABEL
// =========================================

export const getTemperatureConditionLabel = (
  condition: TemperatureCondition
): string => {
  return temperatureConditionLabels[condition] ?? condition;
};

// =========================================
// GET TEMPERATURE CONDITION STYLE
// =========================================

export const getTemperatureConditionStyle = (
  condition: TemperatureCondition
): string => {
  return (
    temperatureConditionStyles[condition] ??
    "bg-gray-100 text-gray-600"
  );
};

// =========================================
// GET ALERT STATUS LABEL
// =========================================

export const getTemperatureAlertStatusLabel = (
  status: TemperatureAlertStatus
): string => {
  return temperatureAlertStatusLabels[status] ?? status;
};

// =========================================
// GET ALERT STATUS STYLE
// =========================================

export const getTemperatureAlertStatusStyle = (
  status: TemperatureAlertStatus
): string => {
  return (
    temperatureAlertStatusStyles[status] ??
    "bg-gray-100 text-gray-600"
  );
};

// =========================================
// GET TEMPERATURE SOURCE LABEL
// =========================================

export const getTemperatureSourceLabel = (
  source: TemperatureReadingSource
): string => {
  return temperatureSourceLabels[source] ?? source;
};

// =========================================
// FORMAT DATE
// =========================================

export const formatTemperatureDate = (
  date?: string | Date | null
): string => {
  if (!date) {
    return "N/A";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(parsedDate);
};

// =========================================
// FORMAT DATE ONLY
// =========================================

export const formatTemperatureDateOnly = (
  date?: string | Date | null
): string => {
  if (!date) {
    return "N/A";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
};

// =========================================
// GET READING AGE
// =========================================

export const getTemperatureReadingAge = (
  date?: string | Date | null
): string => {
  if (!date) {
    return "Unknown";
  }

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) {
    return "Unknown";
  }

  const difference = Date.now() - timestamp;

  if (difference < 0) {
    return "In the future";
  }

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days} day${days === 1 ? "" : "s"} ago`;
};

// =========================================
// GET TRUCK REFERENCE
// =========================================

export const getTemperatureTruckNumber = (
  truck:
    | string
    | { _id: string; truckNumber: string }
    | null
    | undefined
): string => {
  if (!truck) {
    return "Unknown truck";
  }

  if (typeof truck === "string") {
    return truck;
  }

  return truck.truckNumber || truck._id;
};

// =========================================
// GET SHIPMENT REFERENCE
// =========================================

export const getTemperatureShipmentNumber = (
  shipment:
    | string
    | { _id: string; shipmentNumber: string }
    | null
    | undefined
): string => {
  if (!shipment) {
    return "Unknown shipment";
  }

  if (typeof shipment === "string") {
    return shipment;
  }

  return shipment.shipmentNumber || shipment._id;
};

// =========================================
// GET TEMPERATURE ALERT DEVIATION MESSAGE
// =========================================

export const getTemperatureAlertDeviationMessage = (
  alert: TemperatureAlert
): string => {
  if (alert.condition === "BELOW_RANGE") {
    return `Temperature is ${formatTemperatureDeviation(
      alert.deviationCelsius
    )} below the allowed minimum.`;
  }

  if (alert.condition === "ABOVE_RANGE") {
    return `Temperature is ${formatTemperatureDeviation(
      alert.deviationCelsius
    )} above the allowed maximum.`;
  }

  return "No temperature deviation.";
};

// =========================================
// CHECK IF ALERT CAN BE ACKNOWLEDGED
// =========================================

export const canAcknowledgeTemperatureAlert = (
  status: TemperatureAlertStatus
): boolean => {
  return status === "OPEN";
};

// =========================================
// CHECK IF ALERT CAN BE RESOLVED
// =========================================

export const canResolveTemperatureAlert = (
  status: TemperatureAlertStatus
): boolean => {
  return status === "ACKNOWLEDGED";
};

// =========================================
// CALCULATE TEMPERATURE DEVIATION
// =========================================

export const calculateTemperatureDeviation = (
  temperature: number,
  minAllowed: number,
  maxAllowed: number
): {
  condition: TemperatureCondition;
  deviation: number;
} => {
  if (temperature < minAllowed) {
    return {
      condition: "BELOW_RANGE",
      deviation: minAllowed - temperature,
    };
  }

  if (temperature > maxAllowed) {
    return {
      condition: "ABOVE_RANGE",
      deviation: temperature - maxAllowed,
    };
  }

  return {
    condition: "NORMAL",
    deviation: 0,
  };
};

// =========================================
// CHECK TEMPERATURE RANGE
// =========================================

export const isTemperatureWithinRange = (
  temperature: number,
  minAllowed: number,
  maxAllowed: number
): boolean => {
  if (
    !Number.isFinite(temperature) ||
    !Number.isFinite(minAllowed) ||
    !Number.isFinite(maxAllowed) ||
    minAllowed > maxAllowed
  ) {
    return false;
  }

  return (
    temperature >= minAllowed &&
    temperature <= maxAllowed
  );
};

// =========================================
// GET API ERROR MESSAGE
// =========================================

export const getTemperatureApiErrorMessage = (
  error: unknown
): string => {
  if (!error || typeof error !== "object") {
    return "Something went wrong. Please try again.";
  }

  const apiError = error as {
    status?: number | string;
    data?: {
      message?: string;
      errors?: unknown;
    };
    error?: string;
  };

  if (apiError.data?.message) {
    return apiError.data.message;
  }

  if (apiError.error) {
    return apiError.error;
  }

  if (apiError.status === "FETCH_ERROR") {
    return "Unable to connect to the server. Please check your connection.";
  }

  if (apiError.status === "TIMEOUT_ERROR") {
    return "The request timed out. Please try again.";
  }

  if (apiError.status === 404) {
    return "Requested temperature resource was not found.";
  }

  if (apiError.status === 400) {
    return "Invalid temperature request. Please check your input.";
  }

  if (apiError.status === 500) {
    return "Internal server error. Please try again later.";
  }

  return "Something went wrong. Please try again.";
};
</CodeBlock>

### এই Utils-এ কী থাকছে?

- Temperature ও temperature range formatting।
- Normal / Below Range / Above Range status labels।
- Alert status colors।
- Date এবং reading age formatting।
- Truck ও Shipment reference helpers।
- Temperature deviation calculation।
- Temperature range validation।
- API error handling।

ফাইলটি তৈরি করে `done` বলো। এরপর Temperature Monitoring Dashboard-এর main page তৈরি করব।

<!-- Original message ID: 66050aec-f4fc-4d4b-b3dd-be7051012221 -->

### 120. User prompt / input — 2026-12-21 12:42:55 BDT

done

<!-- Original message ID: d4f03efa-e5ff-48f9-8f8d-1ecfdde29d77 -->

### 121. ChatGPT response — 2026-12-21 12:43:16 BDT

এবার Temperature Monitoring-এর মূল Dashboard তৈরি করব। এখানে Temperature readings, deviation alerts, status summary এবং temperature trend chart দেখা যাবে।

## Step 22: Temperature Dashboard Page

ফাইল তৈরি করো:

`apps/web/src/pages/TemperaturePage.tsx`

সম্পূর্ণ code:

<CodeBlock language="tsx" editable>
import { useMemo } from "react";

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  RefreshCw,
  Thermometer,
  Truck,
  Package,
  Loader2,
  TrendingUp,
} from "lucide-react";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  useGetTemperatureReadingsQuery,
  useGetTemperatureAlertsQuery,
} from "../redux/api/temperatureApi";

import {
  formatTemperature,
  formatTemperatureDate,
  formatTemperatureRange,
  getTemperatureConditionStyle,
  getTemperatureConditionLabel,
  getTemperatureAlertStatusStyle,
  getTemperatureAlertStatusLabel,
  getTemperatureTruckNumber,
  getTemperatureShipmentNumber,
  getTemperatureSourceLabel,
  getTemperatureApiErrorMessage,
} from "../utils/temperature.utils";

import type {
  TemperatureAlertStatus,
} from "../redux/types/temperature.types";

// =========================================
// CONSTANTS
// =========================================

const PAGE_LIMIT = 10;

// =========================================
// SUMMARY CARD
// =========================================

interface SummaryCardProps {
  title: string;
  value: number | string;
  description: string;
  icon: React.ReactNode;
  iconStyle: string;
  valueStyle?: string;
}

const SummaryCard = ({
  title,
  value,
  description,
  icon,
  iconStyle,
  valueStyle = "text-slate-900",
}: SummaryCardProps) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h2
            className={`mt-2 text-3xl font-bold ${valueStyle}`}
          >
            {value}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className={`shrink-0 rounded-xl p-3 ${iconStyle}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

// =========================================
// LOADING STATE
// =========================================

const LoadingState = ({ message }: { message: string }) => {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-3">
      <Loader2
        size={28}
        className="animate-spin text-cyan-600"
      />

      <p className="text-sm text-slate-500">
        {message}
      </p>
    </div>
  );
};

// =========================================
// ERROR STATE
// =========================================

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

const ErrorState = ({
  message,
  onRetry,
}: ErrorStateProps) => {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center px-5 text-center">
      <div className="rounded-full bg-red-50 p-3 text-red-600">
        <AlertCircle size={26} />
      </div>

      <p className="mt-3 text-sm font-semibold text-slate-900">
        Unable to load data
      </p>

      <p className="mt-2 max-w-md text-xs text-slate-500">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700"
      >
        <RefreshCw size={14} />
        Try Again
      </button>
    </div>
  );
};

// =========================================
// TEMPERATURE PAGE
// =========================================

const TemperaturePage = () => {
  // =========================================
  // TEMPERATURE READING QUERY
  // =========================================

  const {
    currentData: readingData,
    isLoading: isLoadingReadings,
    isFetching: isFetchingReadings,
    error: readingError,
    refetch: refetchReadings,
  } = useGetTemperatureReadingsQuery({
    page: 1,
    limit: PAGE_LIMIT,
  });

  // =========================================
  // TEMPERATURE ALERT QUERY
  // =========================================

  const {
    currentData: alertData,
    isLoading: isLoadingAlerts,
    isFetching: isFetchingAlerts,
    error: alertError,
    refetch: refetchAlerts,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 10,
  });

  // =========================================
  // ALERT STATUS COUNT QUERIES
  // =========================================

  const { currentData: openAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "OPEN",
    });

  const { currentData: acknowledgedAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "ACKNOWLEDGED",
    });

  const { currentData: resolvedAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "RESOLVED",
    });

  // =========================================
  // DATA
  // =========================================

  const readings = readingData?.readings ?? [];
  const alerts = alertData?.alerts ?? [];

  const totalReadings =
    readingData?.pagination.total ?? 0;

  const openAlerts =
    openAlertData?.pagination.total ?? 0;

  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination.total ?? 0;

  const resolvedAlerts =
    resolvedAlertData?.pagination.total ?? 0;

  const isLoading =
    isLoadingReadings || isLoadingAlerts;

  const isFetching =
    isFetchingReadings || isFetchingAlerts;

  // =========================================
  // REFRESH
  // =========================================

  const handleRefresh = () => {
    void refetchReadings();
    void refetchAlerts();
  };

  // =========================================
  // TEMPERATURE CHART DATA
  // =========================================

  const chartData = useMemo(() => {
    return [...readings]
      .reverse()
      .map((reading) => ({
        time: new Date(
          reading.recordedAt
        ).toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        }),

        temperature: reading.temperatureCelsius,

        minimum: reading.minAllowedCelsius,

        maximum: reading.maxAllowedCelsius,
      }));
  }, [readings]);

  // =========================================
  // ACTIVE ALERTS
  // =========================================

  const recentAlerts = alerts.slice(0, 6);

  const hasReadingError = Boolean(
    readingError && !readingData
  );

  const hasAlertError = Boolean(
    alertError && !alertData
  );

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* =====================================
          PAGE HEADER
      ===================================== */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
              <Thermometer size={21} />
            </div>

            <span className="text-sm font-semibold uppercase tracking-wider text-cyan-700">
              Cold Chain Operations
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Temperature Monitoring
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Monitor shipment temperatures, detect deviations,
            and manage temperature alerts in real time.
          </p>
        </div>

        <div className="flex flex-nowrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />

            Refresh
          </button>
        </div>
      </div>

      {/* =====================================
          SUMMARY CARDS
      ===================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <SummaryCard
          title="Total Readings"
          value={
            isLoading ? "..." : totalReadings
          }
          description="All recorded temperature readings"
          icon={<Activity size={22} />}
          iconStyle="bg-cyan-50 text-cyan-700"
        />

        <SummaryCard
          title="Open Alerts"
          value={
            openAlertData ? openAlerts : "..."
          }
          description="Waiting for dispatcher acknowledgement"
          icon={<AlertTriangle size={22} />}
          iconStyle="bg-red-50 text-red-600"
          valueStyle="text-red-600"
        />

        <SummaryCard
          title="Acknowledged"
          value={
            acknowledgedAlertData
              ? acknowledgedAlerts
              : "..."
          }
          description="Currently under investigation"
          icon={<Bell size={22} />}
          iconStyle="bg-amber-50 text-amber-700"
          valueStyle="text-amber-700"
        />

        <SummaryCard
          title="Resolved Alerts"
          value={
            resolvedAlertData
              ? resolvedAlerts
              : "..."
          }
          description="Successfully resolved alerts"
          icon={<CheckCircle2 size={22} />}
          iconStyle="bg-emerald-50 text-emerald-700"
          valueStyle="text-emerald-700"
        />

      </div>

      {/* =====================================
          TEMPERATURE TREND AND STATUS
      ===================================== */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Temperature Chart */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Temperature Trend
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Latest 10 temperature readings
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Activity size={15} />
              Reading History
            </div>
          </div>

          <div className="mt-6 h-[300px] w-full">

            {isLoadingReadings ? (
              <LoadingState message="Loading temperature chart..." />
            ) : hasReadingError ? (
              <ErrorState
                message={getTemperatureApiErrorMessage(
                  readingError
                )}
                onRetry={() => void refetchReadings()}
              />
            ) : chartData.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Thermometer
                  size={34}
                  className="text-slate-300"
                />

                <p className="mt-3 text-sm font-semibold text-slate-700">
                  No temperature data available
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Temperature readings will appear here.
                </p>
              </div>
            ) : (
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <LineChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 15,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />

                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 11 }}
                    stroke="#94a3b8"
                  />

                  <YAxis
                    tick={{ fontSize: 11 }}
                    stroke="#94a3b8"
                    tickFormatter={(value: number) =>
                      `${value}°C`
                    }
                  />

                  <Tooltip
                    formatter={(value) =>
                      typeof value === "number"
                        ? [`${value.toFixed(1)}°C`]
                        : [String(value)]
                    }
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />

                  <Legend
                    wrapperStyle={{
                      fontSize: "11px",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="temperature"
                    name="Actual Temperature"
                    stroke="#0891b2"
                    strokeWidth={2.5}
                    dot={{
                      r: 4,
                      fill: "#0891b2",
                    }}
                    activeDot={{
                      r: 6,
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="minimum"
                    name="Minimum Allowed"
                    stroke="#2563eb"
                    strokeDasharray="5 5"
                    strokeWidth={1.5}
                    dot={false}
                  />

                  <Line
                    type="monotone"
                    dataKey="maximum"
                    name="Maximum Allowed"
                    stroke="#dc2626"
                    strokeDasharray="5 5"
                    strokeWidth={1.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}

          </div>

          <p className="mt-3 text-[10px] text-slate-400">
            Chart represents the latest readings returned by the API,
            not continuous live sensor telemetry.
          </p>

        </section>

        {/* Alert Overview */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Alert Overview
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Temperature alert distribution
              </p>
            </div>

            <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
              <Bell size={20} />
            </div>
          </div>

          <div className="mt-6 space-y-5">

            {/* Open */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Open
                </span>

                <span className="text-sm font-bold text-red-600">
                  {openAlertData ? openAlerts : "..."}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-red-500 transition-all"
                  style={{
                    width: `${
                      openAlerts + acknowledgedAlerts + resolvedAlerts > 0
                        ? (openAlerts /
                            (openAlerts +
                              acknowledgedAlerts +
                              resolvedAlerts)) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* Acknowledged */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Acknowledged
                </span>

                <span className="text-sm font-bold text-amber-600">
                  {acknowledgedAlertData
                    ? acknowledgedAlerts
                    : "..."}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all"
                  style={{
                    width: `${
                      openAlerts + acknowledgedAlerts + resolvedAlerts > 0
                        ? (acknowledgedAlerts /
                            (openAlerts +
                              acknowledgedAlerts +
                              resolvedAlerts)) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* Resolved */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Resolved
                </span>

                <span className="text-sm font-bold text-emerald-600">
                  {resolvedAlertData
                    ? resolvedAlerts
                    : "..."}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${
                      openAlerts + acknowledgedAlerts + resolvedAlerts > 0
                        ? (resolvedAlerts /
                            (openAlerts +
                              acknowledgedAlerts +
                              resolvedAlerts)) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

          </div>

          {/* Total */}

          <div className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              Total Temperature Alerts
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {openAlertData &&
              acknowledgedAlertData &&
              resolvedAlertData
                ? openAlerts +
                  acknowledgedAlerts +
                  resolvedAlerts
                : "..."}
            </p>
          </div>

        </section>

      </div>

      {/* =====================================
          RECENT TEMPERATURE READINGS
      ===================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Temperature Readings
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest recorded temperatures from monitored shipments
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock size={15} />
            Latest {PAGE_LIMIT} readings
          </div>
        </div>

        {isLoadingReadings ? (
          <LoadingState message="Loading temperature readings..." />
        ) : hasReadingError ? (
          <ErrorState
            message={getTemperatureApiErrorMessage(
              readingError
            )}
            onRetry={() => void refetchReadings()}
          />
        ) : readings.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center">
            <Thermometer
              size={32}
              className="text-slate-300"
            />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No readings found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Truck
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Shipment
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Temperature
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Allowed Range
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Condition
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Source
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Recorded At
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {readings.map((reading) => (
                  <tr
                    key={reading._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Truck
                          size={16}
                          className="text-slate-400"
                        />

                        <span className="text-sm font-semibold text-slate-800">
                          {getTemperatureTruckNumber(
                            reading.truckId
                          )}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Package
                          size={15}
                          className="text-slate-400"
                        />

                        <span className="text-sm text-slate-700">
                          {getTemperatureShipmentNumber(
                            reading.shipmentId
                          )}
                        </span>
