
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
