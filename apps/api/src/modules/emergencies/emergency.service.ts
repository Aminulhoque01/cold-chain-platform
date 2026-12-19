
import mongoose from "mongoose";

import Emergency from "./emergency.model";
import Shipment from "../shipments/shipment.model";

import {
  EmergencyStatus,
} from "./emergency.interface";

import {
  ShipmentStatus,
} from "../shipments/shipment.interface";

import {
  CreateEmergencyInput,
  UpdateEmergencyInput,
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

        // Validate affected trucks against shipment allocations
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

        // Create emergency report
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

        // Mark shipment as disrupted
        shipment.status = ShipmentStatus.DISRUPTED;
        await shipment.save({ session });

        // Create audit log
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

    if (payload.status === EmergencyStatus.RESOLVED) {
      emergency.resolvedAt = new Date();
    }

    Object.assign(emergency, payload);

    await emergency.save();

    return emergency;
  }
}

export default new EmergencyService();
