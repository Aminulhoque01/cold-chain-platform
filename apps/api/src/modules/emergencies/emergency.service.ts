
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
