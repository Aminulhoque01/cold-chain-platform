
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
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    if (!executedBy || executedBy.trim().length < 2) {
      throw new AppError("Invalid executor name", 400);
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      // 1. Claim the approved rescue plan.
      // A duplicate execution cannot claim an already executed plan.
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
              `Allocation reassignments executed by ${executedBy.trim()}. Physical cargo transfer confirmation is pending.`,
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
          "Rescue plan not found, not approved, or already processed",
          409
        );
      }

      // 2. Validate affected trucks and assignments.
      if (
        !rescuePlan.affectedTrucks.length ||
        !rescuePlan.assignments.length
      ) {
        throw new AppError(
          "Rescue plan has no affected trucks or replacement assignments",
          409
        );
      }

      const isValidPalletCount = (value: number) =>
        Number.isSafeInteger(value) && value > 0;

      const affectedTruckIds = new Set<string>();
      const assignmentTruckIds = new Set<string>();

      let affectedPallets = 0;
      let assignedPallets = 0;

      for (const affected of rescuePlan.affectedTrucks) {
        const truckId = affected.truckId.toString();

        if (
          !isValidPalletCount(affected.palletCount) ||
          affectedTruckIds.has(truckId)
        ) {
          throw new AppError(
            "Invalid or duplicate affected truck allocation",
            409
          );
        }

        affectedTruckIds.add(truckId);
        affectedPallets += affected.palletCount;
      }

      for (const assignment of rescuePlan.assignments) {
        const truckId = assignment.truckId.toString();

        if (
          !isValidPalletCount(assignment.palletCount) ||
          assignmentTruckIds.has(truckId)
        ) {
          throw new AppError(
            "Invalid or duplicate replacement truck assignment",
            409
          );
        }

        // Affected trucks cannot be replacement trucks.
        if (affectedTruckIds.has(truckId)) {
          throw new AppError(
            "An affected truck cannot be used as a replacement truck",
            409
          );
        }

        if (
          !assignment.compatibility.temperatureCompatible ||
          !assignment.compatibility.routeCompatible
        ) {
          throw new AppError(
            `Incompatible replacement truck: ${assignment.truckNumber}`,
            409
          );
        }

        assignmentTruckIds.add(truckId);
        assignedPallets += assignment.palletCount;
      }

      if (
        affectedPallets !== rescuePlan.requiredPallets ||
        assignedPallets !== rescuePlan.requiredPallets ||
        assignedPallets !== rescuePlan.allocatedPallets
      ) {
        throw new AppError(
          "Rescue plan pallet allocation is inconsistent",
          409
        );
      }

      // 3. Validate emergency.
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

      // 4. Validate shipment.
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

      // Verify the current allocation total before changing it.
      const currentAllocatedPallets = shipment.allocations.reduce(
        (total, allocation) => {
          if (!isValidPalletCount(allocation.palletCount)) {
            throw new AppError(
              "Shipment contains an invalid allocation",
              409
            );
          }

          return total + allocation.palletCount;
        },
        0
      );

      if (
        currentAllocatedPallets !== shipment.allocatedPallets
      ) {
        throw new AppError(
          "Shipment allocation total is inconsistent",
          409
        );
      }

      // 5. Validate affected trucks against emergency and shipment.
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

      // 6. Reserve replacement truck capacity atomically.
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
            actor: executedBy,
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

      // 7. Release affected truck capacity atomically.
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
            actor: executedBy,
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

      // 8. Rebuild shipment allocations.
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

      // 9. Verify final shipment allocation invariant.
      const finalAllocatedPallets = updatedAllocations.reduce(
        (total, allocation) =>
          total + allocation.palletCount,
        0
      );

      if (
        finalAllocatedPallets !== shipment.allocatedPallets
      ) {
        throw new AppError(
          "Shipment allocation total does not match allocated pallets",
          409
        );
      }

      shipment.allocations = updatedAllocations;

      // Keep shipment DISRUPTED until physical transfer is confirmed.
      await shipment.save({ session });

      // 10. Keep emergency ACTION_REQUIRED.
      // Database reassignment does not prove physical cargo transfer.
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

      // 11. Shipment reassignment audit.
      await AuditLogService.createAuditLog(
        {
          action: AuditAction.SHIPMENT_REASSIGNED,
          resourceType: "SHIPMENT",
          resourceId: shipment._id.toString(),
          actor: executedBy,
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

      // 12. Rescue execution audit.
      await AuditLogService.createAuditLog(
        {
          action: AuditAction.DISPATCHER_OVERRIDE,
          resourceType: "RESCUE_PLAN",
          resourceId: rescuePlan._id.toString(),
          actor: executedBy,
          description: "Rescue plan executed successfully",
          metadata: {
            emergencyId: emergency._id.toString(),
            shipmentId: shipment._id.toString(),
            requiredPallets: rescuePlan.requiredPallets,
            executedBy,
            physicalTransferConfirmed: false,
          },
        },
        session
      );

      // 13. Commit all operations together.
      await session.commitTransaction();

      return {
        rescuePlan,
        shipment,
        emergency: {
          id: emergency._id,
          status: EmergencyStatus.ACTION_REQUIRED,
        },
        message:
          "Rescue plan executed successfully. Physical cargo transfer confirmation is pending.",
      };
    } catch (error) {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }
}

export default new RescueExecutionService();
