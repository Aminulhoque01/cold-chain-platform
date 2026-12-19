
import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import RescuePlannerService from "./rescue-planner.service";

import { RescuePlanStatus } from "./rescue.interface";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class RescuePlanService {
  // Generate recommendation and save rescue plan
  async generateRescuePlan(emergencyId: string) {
    const recommendation =
      await RescuePlannerService.generateRescueRecommendation(
        emergencyId
      );

    const status =
      recommendation.unallocatedPallets === 0
        ? RescuePlanStatus.PROPOSED
        : RescuePlanStatus.FAILED;

    const [rescuePlan] = await RescuePlan.create([
      {
        emergencyId: recommendation.emergencyId,
        shipmentId: recommendation.shipmentId,
        status,
        affectedTrucks: recommendation.affectedTrucks,
        requiredPallets: recommendation.requiredPallets,
        allocatedPallets: recommendation.allocatedPallets,
        unallocatedPallets: recommendation.unallocatedPallets,
        assignments: recommendation.assignments,
        plannerVersion: recommendation.plannerVersion,
        generatedAt: recommendation.generatedAt,
      },
    ]);

    return {
      rescuePlan,
      message: recommendation.message,
    };
  }

  // Approve rescue plan
  async approveRescuePlan(
    rescuePlanId: string,
    approvedBy: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const rescuePlan = await RescuePlan.findOneAndUpdate(
        {
          _id: rescuePlanId,
          status: RescuePlanStatus.PROPOSED,
          allocatedPallets: { $gt: 0 },
          $expr: {
            $eq: ["$allocatedPallets", "$requiredPallets"],
          },
        },
        {
          $set: {
            status: RescuePlanStatus.APPROVED,
            approvedBy,
            approvedAt: new Date(),
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
          session,
        }
      );

      if (!rescuePlan) {
        throw new AppError(
          "Rescue plan not found, already processed, or incomplete",
          409
        );
      }

      await AuditLogService.createAuditLog(
        {
          action: AuditAction.DISPATCHER_OVERRIDE,
          resourceType: "RESCUE_PLAN",
          resourceId: rescuePlan._id.toString(),
          actor: approvedBy,
          description: "Rescue plan approved by dispatcher",
          metadata: {
            emergencyId: rescuePlan.emergencyId.toString(),
            shipmentId: rescuePlan.shipmentId.toString(),
            approvedBy,
          },
        },
        session
      );

      await session.commitTransaction();

      return rescuePlan;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
  }

  // Reject rescue plan
  async rejectRescuePlan(
    rescuePlanId: string,
    rejectedBy: string,
    rejectionReason: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const rescuePlan = await RescuePlan.findOneAndUpdate(
        {
          _id: rescuePlanId,
          status: RescuePlanStatus.PROPOSED,
        },
        {
          $set: {
            status: RescuePlanStatus.REJECTED,
            rejectedBy,
            rejectedAt: new Date(),
            rejectionReason,
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
          session,
        }
      );

      if (!rescuePlan) {
        throw new AppError(
          "Rescue plan not found or already processed",
          409
        );
      }

      await AuditLogService.createAuditLog(
        {
          action: AuditAction.DISPATCHER_OVERRIDE,
          resourceType: "RESCUE_PLAN",
          resourceId: rescuePlan._id.toString(),
          actor: rejectedBy,
          description: "Rescue plan rejected by dispatcher",
          metadata: {
            emergencyId: rescuePlan.emergencyId.toString(),
            shipmentId: rescuePlan.shipmentId.toString(),
            rejectedBy,
            rejectionReason,
          },
        },
        session
      );

      await session.commitTransaction();

      return rescuePlan;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      await session.endSession();
    }
  }

  // Get all rescue plans
  async getAllRescuePlans() {
    return RescuePlan.find()
      .populate("emergencyId", "reason severity status description")
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .populate("assignments.truckId", "truckNumber status currentLocation")
      .sort({ createdAt: -1 });
  }

  // Get rescue plan by ID
  async getRescuePlanById(rescuePlanId: string) {
    if (!mongoose.Types.ObjectId.isValid(rescuePlanId)) {
      throw new AppError("Invalid rescue plan ID", 400);
    }

    const rescuePlan = await RescuePlan.findById(rescuePlanId)
      .populate("emergencyId", "reason severity status description")
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .populate("assignments.truckId", "truckNumber status currentLocation");

    if (!rescuePlan) {
      throw new AppError("Rescue plan not found", 404);
    }

    return rescuePlan;
  }

  // Get rescue plans for a specific emergency
  async getRescuePlansByEmergency(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    return RescuePlan.find({ emergencyId })
      .populate("assignments.truckId", "truckNumber status currentLocation")
      .sort({ createdAt: -1 });
  }
}

export default new RescuePlanService();
