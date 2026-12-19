
import mongoose from "mongoose";

import Emergency from "./emergency.model";
import Shipment from "../shipments/shipment.model";
import RescuePlan from "../rescue/rescue.model";

import {
  EmergencyStatus,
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
  // Create emergency report
  async createEmergency(payload: CreateEmergencyInput) {
    const session = await mongoose.startSession();

    try {
      const createdEmergency = await session.withTransaction(async () => {
        const shipment = await Shipment.findById(payload.shipmentId)
          .session(session);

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

        const validatedAffectedTrucks = payload.affectedTrucks.map(
          (affectedTruck) => {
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

            if (affectedTruck.palletCount > allocation.palletCount) {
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
          }
        );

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
              affectedTrucks: validatedAffectedTrucks.map((truck) => ({
                truckId: truck.truckId.toString(),
                truckNumber: truck.truckNumber,
                palletCount: truck.palletCount,
              })),
            },
          },
          session
        );

        return emergency;
      });

      return createdEmergency;
    } finally {
      await session.endSession();
    }
  }

  // Get all emergencies
  async getAllEmergencies() {
    return Emergency.find()
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .populate("affectedTrucks.truckId", "truckNumber status currentLocation")
      .sort({ createdAt: -1 });
  }

  // Get emergency by ID
  async getEmergencyById(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const emergency = await Emergency.findById(emergencyId)
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .populate("affectedTrucks.truckId", "truckNumber status currentLocation");

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    return emergency;
  }

  // Update emergency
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

  // Confirm physical cargo transfer
  async confirmPhysicalTransfer(
    emergencyId: string,
    payload: ConfirmPhysicalTransferInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      const result = await session.withTransaction(async () => {
        // 1. Find emergency
        const emergency = await Emergency.findById(emergencyId)
          .session(session);

        if (!emergency) {
          throw new AppError("Emergency not found", 404);
        }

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
