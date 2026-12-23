
ভালো। Rescue Routes পরীক্ষা করেছি। আমাদের Frontend-এর জন্য ৭টি API endpoint রয়েছে:

| কাজ | Endpoint |
|---|---|
| Generate Plan | `POST /api/rescue/generate` |
| Approve | `PATCH /api/rescue/:id/approve` |
| Reject | `PATCH /api/rescue/:id/reject` |
| Execute | `POST /api/rescue/:id/execute` |
| All Plans | `GET /api/rescue` |
| Plans by Emergency | `GET /api/rescue/emergency/:emergencyId` |
| Plan Details | `GET /api/rescue/:id` |

Pagination-ও প্রতি পেজে সর্বোচ্চ ১০টি রাখব। তবে Backend List API-তে Pagination আছে কি না, সেটি যাচাই করে যুক্ত করব।

## Step 2 — Rescue Validation

এবার এই ফাইলটির সম্পূর্ণ code পাঠাও:

`apps/api/src/app/modules/rescue/rescue.validation.ts`

এটি দেখে Generate, Approve, Reject ও Execute form-এর সঠিক fields এবং validation তৈরি করব। তারপর Frontend-এর TypeScript Types তৈরি শুরু করব।

<!-- Original message ID: a683e8c9-f242-424e-afc0-e20f0a4663c4 -->

### 96. User prompt / input — 2026-12-20 22:36:06 BDT

import { z } from "zod";

// Generate Rescue Plan
export const createRescuePlanSchema = z
  .object({
    emergencyId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid emergency ID"),
  })
  .strict();

// Approve Rescue Plan
export const approveRescuePlanSchema = z
  .object({
    approvedBy: z
      .string()
      .trim()
      .min(2, "Approver name must be at least 2 characters")
      .max(100, "Approver name is too long"),
  })
  .strict();

// Reject Rescue Plan
export const rejectRescuePlanSchema = z
  .object({
    rejectedBy: z
      .string()
      .trim()
      .min(2, "Rejector name must be at least 2 characters")
      .max(100, "Rejector name is too long"),

    rejectionReason: z
      .string()
      .trim()
      .min(5, "Rejection reason must be at least 5 characters")
      .max(2000, "Rejection reason is too long"),
  })
  .strict();

// Types
export type CreateRescuePlanInput = z.infer<
  typeof createRescuePlanSchema
>;

export type ApproveRescuePlanInput = z.infer<
  typeof approveRescuePlanSchema
>;

export type RejectRescuePlanInput = z.infer<
  typeof rejectRescuePlanSchema
>;
export const executeRescuePlanSchema = z
  .object({
    executedBy: z
      .string()
      .trim()
      .min(2, "Executor name must be at least 2 characters")
      .max(100, "Executor name cannot exceed 100 characters"),
  })
  .strict();

export type ExecuteRescuePlanInput = z.infer<
  typeof executeRescuePlanSchema
>;

<!-- Original message ID: 0341f7be-7e3e-42f2-9173-2b0c9a2ff737 -->

### 97. ChatGPT response — 2026-12-20 22:36:09 BDT

ভালো। Rescue Validation দেখে Generate, Approve, Reject এবং Execute-এর request payload নিশ্চিত হয়েছি।

আমাদের Frontend-এ এই চারটি workflow থাকবে:

| Action | প্রয়োজনীয় তথ্য |
|---|---|
| Generate Plan | Emergency ID |
| Approve Plan | Approver Name |
| Reject Plan | Rejector Name ও Reason |
| Execute Plan | Executor Name |

বিশেষভাবে, **Reject এবং Execute আলাদা workflow** হিসেবে থাকবে। কোনো Proposed Plan সরাসরি Execute করা যাবে না।

## Step 3 — Rescue Controller

এবার এই ফাইলটির সম্পূর্ণ বর্তমান code পাঠাও:

`apps/api/src/app/modules/rescue/rescue.controller.ts`

এটি দেখে প্রত্যেক API-এর response structure যাচাই করব। এরপর `rescue.service.ts` পরীক্ষা করে Pagination এবং সব Frontend functionality-এর জন্য সঠিক API contract তৈরি করব।

<!-- Original message ID: 388c1d9a-cfec-496f-b8b2-ab10a15af0f6 -->

### 98. User prompt / input — 2026-12-20 22:37:15 BDT

import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import RescuePlanService from "./rescue-plan.service";
import RescueExecutionService from "./rescue-execution.service";

class RescueController {
  // Generate rescue plan
  generateRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await RescuePlanService.generateRescuePlan(
        req.body.emergencyId
      );

      res.status(201).json({
        success: true,
        message: result.message,
        data: result.rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Approve rescue plan
  approveRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan = await RescuePlanService.approveRescuePlan(
        req.params.id as string,
        req.body.approvedBy
      );

      res.status(200).json({
        success: true,
        message: "Rescue plan approved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Reject rescue plan
  rejectRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan = await RescuePlanService.rejectRescuePlan(
        req.params.id as string,
        req.body.rejectedBy,
        req.body.rejectionReason
      );

      res.status(200).json({
        success: true,
        message: "Rescue plan rejected successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Execute approved rescue plan
  executeRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescueExecutionService.executeRescuePlan(
          req.params.id as string,
          req.body.executedBy
        );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all rescue plans
  getAllRescuePlans: RequestHandler = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlans =
        await RescuePlanService.getAllRescuePlans();

      res.status(200).json({
        success: true,
        message: "Rescue plans retrieved successfully",
        data: rescuePlans,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plan by ID
  getRescuePlanById: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan =
        await RescuePlanService.getRescuePlanById(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Rescue plan retrieved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plans by emergency ID
  getRescuePlansByEmergency: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlans =
        await RescuePlanService.getRescuePlansByEmergency(
          req.params.emergencyId as string
        );

      res.status(200).json({
        success: true,
        message: "Emergency rescue plans retrieved successfully",
        data: rescuePlans,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new RescueController();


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

import mongoose, { Schema, Model } from "mongoose";

import {
  IRescuePlan,
  RescuePlanStatus,
} from "./rescue.interface";

const affectedTruckSchema = new Schema(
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
    },
    palletCount: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Pallet count must be a positive integer",
      },
    },
  },
  { _id: false }
);

const compatibilitySchema = new Schema(
  {
    temperatureCompatible: {
      type: Boolean,
      required: true,
    },
    routeCompatible: {
      type: Boolean,
      required: true,
    },
    capacityAvailable: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const assignmentSchema = new Schema(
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
    },
    palletCount: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Pallet count must be a positive integer",
      },
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    compatibility: {
      type: compatibilitySchema,
      required: true,
    },
    reasons: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const rescuePlanSchema = new Schema<IRescuePlan>(
  {
    emergencyId: {
      type: Schema.Types.ObjectId,
      ref: "Emergency",
      required: true,
      index: true,
    },

    shipmentId: {
      type: Schema.Types.ObjectId,
      ref: "Shipment",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: Object.values(RescuePlanStatus),
      default: RescuePlanStatus.PROPOSED,
      required: true,
      index: true,
    },

    affectedTrucks: {
      type: [affectedTruckSchema],
      required: true,
    },

    requiredPallets: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Required pallets must be a positive integer",
      },
    },

    allocatedPallets: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Allocated pallets must be a non-negative integer",
      },
    },

    unallocatedPallets: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Unallocated pallets must be a non-negative integer",
      },
    },

    assignments: {
      type: [assignmentSchema],
      default: [],
    },

    plannerVersion: {
      type: String,
      required: true,
      default: "1.0.0",
    },

    generatedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    approvedBy: {
      type: String,
      trim: true,
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    rejectedBy: {
      type: String,
      trim: true,
      default: null,
    },

    rejectedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },

    executedAt: {
      type: Date,
      default: null,
    },

    executionNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },
  },
  {
  timestamps: true,
  }
);

// Useful query indexes
rescuePlanSchema.index({
  emergencyId: 1,
  createdAt: -1,
});

rescuePlanSchema.index({
  shipmentId: 1,
  status: 1,
  createdAt: -1,
});

rescuePlanSchema.index({
  status: 1,
  createdAt: -1,
});

const RescuePlan: Model<IRescuePlan> =
  mongoose.models.RescuePlan ||
  mongoose.model<IRescuePlan>("RescuePlan", rescuePlanSchema);

export default RescuePlan;

<!-- Original message ID: 36cba459-ad75-4bae-825b-747a5569f603 -->

### 99. ChatGPT response — 2026-12-20 22:37:32 BDT

এবার তোমার দেওয়া Rescue Module-এর কোডগুলো পরীক্ষা করেছি। তুমি একসঙ্গে Controller, Rescue Plan Service, Planner Service, Execution Service এবং Model-এর code পাঠিয়েছ।

এখন Backend-এর গুরুত্বপূর্ণ নিয়মগুলো পরিষ্কার:

- শুধু সম্পূর্ণ allocation হলে Rescue Plan `PROPOSED` হবে।
- Allocation অসম্পূর্ণ হলে `FAILED` হবে।
- শুধুমাত্র `PROPOSED` Plan Approve বা Reject করা যাবে।
- শুধুমাত্র `APPROVED` Plan Execute করা যাবে।
- Execute হওয়ার পর Emergency `ACTION_REQUIRED` থাকবে।
- Physical Transfer Confirmation না হওয়া পর্যন্ত Shipment `DISRUPTED` থাকবে।

আমরা আগের Backend workflow পরিবর্তন না করে Frontend তৈরি করব। Rescue Plan List-এও Server-side Pagination রাখব—প্রতি পেজে ১০টি।

## Step 1 — Rescue Pagination Service

নতুন ফাইল তৈরি করো:

`apps/api/src/app/modules/rescue/rescue.query.service.ts`

এই Service-এ Pagination, Search এবং Status Filter থাকবে।

<CodeBlock language="typescript" id="rescue-query-service">
import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";

import { RescuePlanStatus } from "./rescue.interface";

import AppError from "../../utils/AppError";

interface RescuePlanQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

interface RescuePlanFilter {
  [key: string]: any;
}

const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

class RescueQueryService {
  // Build search and status filters
  private async buildFilter(
    query: RescuePlanQuery
  ): Promise<RescuePlanFilter> {
    const filter: RescuePlanFilter = {};

    // Status filter
    if (query.status?.trim()) {
      const status = query.status.trim();

      if (
        !Object.values(RescuePlanStatus).includes(
          status as RescuePlanStatus
        )
      ) {
        throw new AppError("Invalid rescue plan status", 400);
      }

      filter.status = status;
    }

    // Global search
    if (query.search?.trim()) {
      const searchValue = query.search.trim();

      const searchRegex = new RegExp(
        escapeRegex(searchValue),
        "i"
      );

      // Find matching emergencies
      const matchingEmergencyIds = await Emergency.find({
        $or: [
          { reason: searchRegex },
          { severity: searchRegex },
          { status: searchRegex },
          { description: searchRegex },
        ],
      }).distinct("_id");

      // Find matching shipments
      const matchingShipmentIds = await Shipment.find({
        $or: [
          { shipmentNumber: searchRegex },
          { customerName: searchRegex },
        ],
      }).distinct("_id");

      const searchConditions: RescuePlanFilter[] = [
        { plannerVersion: searchRegex },
        { status: searchRegex },
        { "assignments.truckNumber": searchRegex },
        { "affectedTrucks.truckNumber": searchRegex },
      ];

      if (matchingEmergencyIds.length > 0) {
        searchConditions.push({
          emergencyId: {
            $in: matchingEmergencyIds,
          },
        });
      }

      if (matchingShipmentIds.length > 0) {
        searchConditions.push({
          shipmentId: {
            $in: matchingShipmentIds,
          },
        });
      }

      // Search by Rescue Plan ID
      if (
        mongoose.Types.ObjectId.isValid(searchValue)
      ) {
        searchConditions.push({
          _id: searchValue,
        });
      }

      filter.$or = searchConditions;
    }

    return filter;
  }

  // Get all rescue plans with pagination
  async getAllRescuePlans(query: RescuePlanQuery) {
    const page = Math.max(
      1,
      Math.floor(Number(query.page) || 1)
    );

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(query.limit) || 10))
    );

    const skip = (page - 1) * limit;

    const filter = await this.buildFilter(query);

    const [rescuePlans, total] = await Promise.all([
      RescuePlan.find(filter)
        .populate(
          "emergencyId",
          "reason severity status description"
        )
        .populate(
          "shipmentId",
          "shipmentNumber customerName status priority"
        )
        .populate(
          "affectedTrucks.truckId",
          "truckNumber status currentLocation"
        )
        .populate(
          "assignments.truckId",
          "truckNumber status currentLocation"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      RescuePlan.countDocuments(filter),
    ]);

    return {
      rescuePlans,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get rescue plans by emergency with pagination
  async getRescuePlansByEmergency(
    emergencyId: string,
    query: RescuePlanQuery
  ) {
    if (
      !mongoose.Types.ObjectId.isValid(emergencyId)
    ) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const page = Math.max(
      1,
      Math.floor(Number(query.page) || 1)
    );

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(query.limit) || 10))
    );

    const skip = (page - 1) * limit;

    const searchFilter = await this.buildFilter(query);

    const filter: RescuePlanFilter = {
      ...searchFilter,
      emergencyId,
    };

    const [rescuePlans, total] = await Promise.all([
      RescuePlan.find(filter)
        .populate(
          "affectedTrucks.truckId",
          "truckNumber status currentLocation"
        )
        .populate(
          "assignments.truckId",
          "truckNumber status currentLocation"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      RescuePlan.countDocuments(filter),
    ]);

    return {
      rescuePlans,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export default new RescueQueryService();
</CodeBlock>

এখন এই ফাইলটি তৈরি করে সম্পূর্ণ code বসাও।

এটি হয়ে গেলে `done` বলো। পরের ধাপে `rescue.controller.ts` সম্পূর্ণ আপডেট করব, যাতে নতুন Pagination ও Search API থেকে কাজ করে।

<!-- Original message ID: 32b2ccd7-9a98-4273-9b2c-10078a09ce2f -->

### 100. User prompt / input — 2026-12-20 22:38:39 BDT

done

<!-- Original message ID: 66148f6d-7fef-492b-9934-0ebf848e777c -->

### 101. ChatGPT response — 2026-12-20 22:38:43 BDT

চমৎকার। Rescue Pagination Service তৈরি হয়েছে।

এবার Controller আপডেট করব, যাতে Frontend থেকে `page`, `limit`, `search` এবং `status` পাঠানো যায়।

## Step 2 — `rescue.controller.ts` সম্পূর্ণ Replace করো

ফাইল:

`apps/api/src/app/modules/rescue/rescue.controller.ts`

পুরোনো code মুছে নিচের সম্পূর্ণ code বসাও।

<CodeBlock language="typescript" id="rescue-controller-pagination">
import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import RescuePlanService from "./rescue-plan.service";
import RescueExecutionService from "./rescue-execution.service";
import RescueQueryService from "./rescue.query.service";

class RescueController {
  // Generate rescue plan
  generateRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescuePlanService.generateRescuePlan(
          req.body.emergencyId
        );

      res.status(201).json({
        success: true,
        message: result.message,
        data: result.rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Approve rescue plan
  approveRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan =
        await RescuePlanService.approveRescuePlan(
          req.params.id as string,
          req.body.approvedBy
        );

      res.status(200).json({
        success: true,
        message: "Rescue plan approved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Reject rescue plan
  rejectRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan =
        await RescuePlanService.rejectRescuePlan(
          req.params.id as string,
          req.body.rejectedBy,
          req.body.rejectionReason
        );

      res.status(200).json({
        success: true,
        message: "Rescue plan rejected successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Execute approved rescue plan
  executeRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescueExecutionService.executeRescuePlan(
          req.params.id as string,
          req.body.executedBy
        );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all rescue plans with pagination and filters
  getAllRescuePlans: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescueQueryService.getAllRescuePlans({
          page: Number(req.query.page) || 1,
          limit: Number(req.query.limit) || 10,
          search: req.query.search as string | undefined,
          status: req.query.status as string | undefined,
        });

      res.status(200).json({
        success: true,
        message: "Rescue plans retrieved successfully",
        data: result.rescuePlans,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plan by ID
  getRescuePlanById: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan =
        await RescuePlanService.getRescuePlanById(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Rescue plan retrieved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plans by emergency ID with pagination
  getRescuePlansByEmergency: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescueQueryService.getRescuePlansByEmergency(
          req.params.emergencyId as string,
          {
            page: Number(req.query.page) || 1,
            limit: Number(req.query.limit) || 10,
            search: req.query.search as string | undefined,
            status: req.query.status as string | undefined,
          }
        );

      res.status(200).json({
        success: true,
        message: "Emergency rescue plans retrieved successfully",
        data: result.rescuePlans,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new RescueController();
</CodeBlock>

এখন List API এভাবে কাজ করবে:

```http
GET /api/rescue?page=1&limit=10
GET /api/rescue?status=PROPOSED&page=1&limit=10
GET /api/rescue?search=TRK-001&page=1&limit=10
GET /api/rescue/emergency/EMERGENCY_ID?page=1&limit=10
```

**এখন ফাইলটি Replace করে `done` বলো।** এরপর Rescue-এর Frontend Types তৈরি করব।

<!-- Original message ID: 50af3510-f199-498a-8228-1158bb0489e1 -->

### 102. User prompt / input — 2026-12-20 22:39:14 BDT

done

<!-- Original message ID: ab24a373-bfb9-479a-a2f4-f6419f11a44d -->

### 103. ChatGPT response — 2026-12-20 22:39:18 BDT

চমৎকার! Backend-এর Rescue List, Search, Status Filter এবং Pagination Controller প্রস্তুত।

এবার Frontend-এর Rescue TypeScript Types তৈরি করব।

## Step 3 — `src/redux/types/rescue.types.ts`

নতুন ফাইল তৈরি করো:

`apps/web/src/redux/types/rescue.types.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" id="rescue-types">
export type RescuePlanStatus =
  | "PROPOSED"
  | "APPROVED"
  | "REJECTED"
  | "EXECUTED"
  | "FAILED"
  | "EXPIRED";

export type EmergencyStatus =
  | "REPORTED"
  | "INVESTIGATING"
  | "ACTION_REQUIRED"
  | "RESOLVED"
  | "CANCELLED";

export type EmergencySeverity =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type ShipmentStatus =
  | "PENDING"
  | "BOOKED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "DISRUPTED"
  | "CANCELLED";

export type ShipmentPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "CRITICAL";

export type TruckStatus =
  | "AVAILABLE"
  | "IN_TRANSIT"
  | "MAINTENANCE"
  | "DISABLED";

// Populated emergency information
export interface RescueEmergencySummary {
  _id: string;
  reason: string;
  severity: EmergencySeverity;
  status: EmergencyStatus;
  description: string;
}

// Populated shipment information
export interface RescueShipmentSummary {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  status: ShipmentStatus;
  priority: ShipmentPriority;
}

// Populated truck information
export interface RescueTruckSummary {
  _id: string;
  truckNumber: string;
  status: TruckStatus;
  currentLocation?: {
    hubId: string;
    latitude?: number;
    longitude?: number;
  };
}

// Affected truck
export interface RescueAffectedTruck {
  truckId: string | RescueTruckSummary;
  truckNumber: string;
  palletCount: number;
}

// Truck compatibility
export interface RescueCompatibility {
  temperatureCompatible: boolean;
  routeCompatible: boolean;
  capacityAvailable: number;
}

// Replacement truck assignment
export interface RescueAssignment {
  truckId: string | RescueTruckSummary;
  truckNumber: string;
  palletCount: number;
  score: number;
  compatibility: RescueCompatibility;
  reasons: string[];
}

// Main Rescue Plan
export interface RescuePlan {
  _id: string;

  emergencyId: string | RescueEmergencySummary;
  shipmentId: string | RescueShipmentSummary;

  status: RescuePlanStatus;

  affectedTrucks: RescueAffectedTruck[];

  requiredPallets: number;
  allocatedPallets: number;
  unallocatedPallets: number;

  assignments: RescueAssignment[];

  plannerVersion: string;
  generatedAt: string;

  approvedBy?: string | null;
  approvedAt?: string | null;

  rejectedBy?: string | null;
  rejectedAt?: string | null;
  rejectionReason?: string | null;

  executedAt?: string | null;
  executionNotes?: string | null;

  createdAt: string;
  updatedAt: string;
}

// Generate rescue plan
export interface GenerateRescuePlanRequest {
  emergencyId: string;
}

// Approve rescue plan
export interface ApproveRescuePlanRequest {
  approvedBy: string;
}

// Reject rescue plan
export interface RejectRescuePlanRequest {
  rejectedBy: string;
  rejectionReason: string;
}

// Execute rescue plan
export interface ExecuteRescuePlanRequest {
  executedBy: string;
}

// Rescue execution result
export interface RescueExecutionResult {
  rescuePlan: RescuePlan;

  shipment: {
    _id: string;
    shipmentNumber: string;
    status: ShipmentStatus;
    [key: string]: unknown;
  };

  emergency: {
    id: string;
    status: EmergencyStatus;
  };

  message: string;
}

// Pagination and filtering
export interface GetRescuePlansParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: RescuePlanStatus;
}

// Pagination information
export interface RescuePlanPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Paginated Rescue Plan list
export interface RescuePlanListResult {
  rescuePlans: RescuePlan[];
  pagination: RescuePlanPagination;
}

// Standard API response
export interface RescueApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Paginated API response
export interface PaginatedRescueApiResponse {
  success: boolean;
  message: string;
  data: RescuePlan[];
  pagination: RescuePlanPagination;
}
</CodeBlock>

এখানে Backend-এর সব Rescue Plan Status, Assignment, Compatibility, API Request এবং Pagination Types যুক্ত হয়েছে।

**ফাইলটি তৈরি করে `done` বলো।** এরপর `rescueApi.ts` তৈরি করব, যেখানে Generate, Approve, Reject, Execute ও List-এর RTK Query endpoints থাকবে।

<!-- Original message ID: fbfcd0b9-1003-4ba5-971e-41122e537464 -->

### 104. User prompt / input — 2026-12-20 22:40:31 BDT

done

<!-- Original message ID: 7775c9cf-bfd9-4034-acde-10cd29cb920b -->

### 105. ChatGPT response — 2026-12-20 22:40:35 BDT

চমৎকার! Rescue TypeScript Types তৈরি হয়েছে। এবার Frontend-এর API Layer তৈরি করব।

## Step 4 — `src/redux/api/rescueApi.ts`

নতুন ফাইল তৈরি করো:

`apps/web/src/redux/api/rescueApi.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" id="rescue-api">
import { baseApi } from "./baseApi";

import type {
  RescuePlan,
  RescueApiResponse,
  GenerateRescuePlanRequest,
  ApproveRescuePlanRequest,
  RejectRescuePlanRequest,
  ExecuteRescuePlanRequest,
  RescueExecutionResult,
  GetRescuePlansParams,
  RescuePlanListResult,
  PaginatedRescueApiResponse,
} from "../types/rescue.types";

interface RescuePlansByEmergencyArg {
  emergencyId: string;
  params?: GetRescuePlansParams;
}

export const rescueApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: All rescue plans with pagination and filters
    getRescuePlans: builder.query<
      RescuePlanListResult,
      GetRescuePlansParams | void
    >({
      query: (params) => ({
        url: "/rescue",
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedRescueApiResponse
      ): RescuePlanListResult => ({
        rescuePlans: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.rescuePlans.map((plan) => ({
                type: "RescuePlans" as const,
                id: plan._id,
              })),
              {
                type: "RescuePlans" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "RescuePlans" as const,
                id: "LIST",
              },
            ],
    }),

    // GET: Single rescue plan
    getRescuePlanById: builder.query<RescuePlan, string>({
      query: (id) => ({
        url: `/rescue/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: RescueApiResponse<RescuePlan>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "RescuePlans",
          id,
        },
      ],
    }),

    // GET: Rescue plans by emergency
    getRescuePlansByEmergency: builder.query<
      RescuePlanListResult,
      RescuePlansByEmergencyArg
    >({
      query: ({ emergencyId, params }) => ({
        url: `/rescue/emergency/${emergencyId}`,
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedRescueApiResponse
      ): RescuePlanListResult => ({
        rescuePlans: response.data,
        pagination: response.pagination,
      }),

      providesTags: (_result, _error, arg) => [
        {
          type: "RescuePlans",
          id: `EMERGENCY-${arg.emergencyId}`,
        },
      ],
    }),

    // POST: Generate rescue plan
    generateRescuePlan: builder.mutation<
      RescuePlan,
      GenerateRescuePlanRequest
    >({
      query: (body) => ({
        url: "/rescue/generate",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: RescueApiResponse<RescuePlan>
      ) => response.data,

      invalidatesTags: [
        {
          type: "RescuePlans",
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
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // PATCH: Approve rescue plan
    approveRescuePlan: builder.mutation<
      RescuePlan,
      {
        id: string;
        body: ApproveRescuePlanRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/rescue/${id}/approve`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: RescueApiResponse<RescuePlan>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "RescuePlans",
          id: arg.id,
        },
        {
          type: "RescuePlans",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // PATCH: Reject rescue plan
    rejectRescuePlan: builder.mutation<
      RescuePlan,
      {
        id: string;
        body: RejectRescuePlanRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/rescue/${id}/reject`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: RescueApiResponse<RescuePlan>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "RescuePlans",
          id: arg.id,
        },
        {
          type: "RescuePlans",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // POST: Execute approved rescue plan
    executeRescuePlan: builder.mutation<
      RescueExecutionResult,
      {
        id: string;
        body: ExecuteRescuePlanRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/rescue/${id}/execute`,
        method: "POST",
        body,
      }),

      transformResponse: (
        response: RescueApiResponse<RescueExecutionResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "RescuePlans",
          id: arg.id,
        },
        {
          type: "RescuePlans",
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
        "Trucks",
        "Dashboard",
        "AuditLogs",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetRescuePlansQuery,
  useGetRescuePlanByIdQuery,
  useGetRescuePlansByEmergencyQuery,
  useGenerateRescuePlanMutation,
  useApproveRescuePlanMutation,
  useRejectRescuePlanMutation,
  useExecuteRescuePlanMutation,
} = rescueApi;
</CodeBlock>

এখন আমাদের Rescue API-তে সাতটি endpoint যুক্ত হয়েছে। Generate, Approve, Reject ও Execute-এর পর সংশ্লিষ্ট cached data refresh হবে।

**ফাইলটি তৈরি করে `done` বলো।** এরপর Rescue Planner-এর Utility Functions তৈরি করব।

<!-- Original message ID: 63db1c01-29af-492f-bca5-bd6d0d8af3aa -->

### 106. User prompt / input — 2026-12-20 22:41:25 BDT

done

<!-- Original message ID: 30d74f3f-8cc9-42c3-b75b-21a8057239b3 -->

### 107. ChatGPT response — 2026-12-20 22:41:30 BDT

চমৎকার! Rescue API তৈরি হয়েছে। এবার Utility Functions তৈরি করব, যাতে Status Badge, Allocation Progress, Compatibility Score, Date এবং Error Message সব জায়গায় একইভাবে দেখানো যায়।

## Step 5 — `src/utils/rescue.utils.ts`

নতুন ফাইল তৈরি করো:

`apps/web/src/utils/rescue.utils.ts`

সম্পূর্ণ code:

<CodeBlock language="typescript" id="rescue-utils">
import type {
  RescuePlanStatus,
  RescuePlan,
} from "../redux/types/rescue.types";

// Rescue status labels
export const rescueStatusLabels: Record<
  RescuePlanStatus,
  string
> = {
  PROPOSED: "Proposed",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  EXECUTED: "Executed",
  FAILED: "Failed",
  EXPIRED: "Expired",
};

// Rescue status colors
export const rescueStatusStyles: Record<
  RescuePlanStatus,
  string
> = {
  PROPOSED:
    "bg-blue-50 text-blue-700 ring-blue-200",

  APPROVED:
    "bg-emerald-50 text-emerald-700 ring-emerald-200",

  REJECTED:
    "bg-red-50 text-red-700 ring-red-200",

  EXECUTED:
    "bg-violet-50 text-violet-700 ring-violet-200",

  FAILED:
    "bg-rose-50 text-rose-700 ring-rose-200",

  EXPIRED:
    "bg-slate-100 text-slate-600 ring-slate-200",
};

// Format date and time
export const formatRescueDate = (
  date?: string | Date | null
): string => {
  if (!date) return "—";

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

// Calculate relative plan age
export const getRescuePlanAge = (
  date?: string | Date | null
): string => {
  if (!date) return "Unknown";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) {
    return "Unknown";
  }

  const difference = Math.max(
    0,
    Date.now() - timestamp
  );

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days}d ago`;
};

// Get allocation percentage
export const getRescueAllocationPercentage = (
  allocatedPallets: number,
  requiredPallets: number
): number => {
  if (
    !Number.isFinite(requiredPallets) ||
    requiredPallets <= 0
  ) {
    return 0;
  }

  if (!Number.isFinite(allocatedPallets)) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      (allocatedPallets / requiredPallets) * 100
    )
  );
};

// Get score description
export const getRescueScoreLabel = (
  score: number
): string => {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Strong";
  if (score >= 50) return "Moderate";
  if (score > 0) return "Limited";

  return "No score";
};

// Get score color
export const getRescueScoreStyle = (
  score: number
): string => {
  if (score >= 90) {
    return "bg-emerald-50 text-emerald-700";
  }

  if (score >= 75) {
    return "bg-cyan-50 text-cyan-700";
  }

  if (score >= 50) {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-red-50 text-red-700";
};

// Check whether allocation is complete
export const isRescueAllocationComplete = (
  plan: Pick<
    RescuePlan,
    | "requiredPallets"
    | "allocatedPallets"
    | "unallocatedPallets"
  >
): boolean => {
  return (
    plan.requiredPallets > 0 &&
    plan.allocatedPallets === plan.requiredPallets &&
    plan.unallocatedPallets === 0
  );
};

// Get total affected pallets
export const getTotalAffectedPallets = (
  plan: Pick<RescuePlan, "affectedTrucks">
): number => {
  return plan.affectedTrucks.reduce(
    (total, truck) => total + truck.palletCount,
    0
  );
};

// Get total assigned pallets
export const getTotalAssignedPallets = (
  plan: Pick<RescuePlan, "assignments">
): number => {
  return plan.assignments.reduce(
    (total, assignment) => total + assignment.palletCount,
    0
  );
};

// Extract ID from populated or unpopulated reference
export const getRescueReferenceId = (
  reference: string | { _id: string }
): string => {
  return typeof reference === "string"
    ? reference
    : reference._id;
};

// Readable API error
export const getRescueApiErrorMessage = (
  error: unknown
): string => {
  if (
    typeof error !== "object" ||
    error === null
  ) {
    return "Something went wrong. Please try again.";
  }

  if ("data" in error) {
    const response = error.data;

    if (
      typeof response === "object" &&
      response !== null
    ) {
      if (
        "message" in response &&
        typeof response.message === "string"
      ) {
        return response.message;
      }

      if (
        "errors" in response &&
        Array.isArray(response.errors)
      ) {
        return response.errors
          .map((item) => {
            if (
              typeof item === "object" &&
              item !== null &&
              "message" in item &&
              typeof item.message === "string"
            ) {
              return item.message;
            }

            return "";
          })
          .filter(Boolean)
          .join(", ");
      }
    }

    if (
      typeof response === "string" &&
      response.trim()
    ) {
      return response;
    }
  }

  if (
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};

// Check whether a plan can be approved
export const canApproveRescuePlan = (
  plan: RescuePlan
): boolean => {
  return (
    plan.status === "PROPOSED" &&
    isRescueAllocationComplete(plan)
  );
};

// Check whether a plan can be rejected
export const canRejectRescuePlan = (
  plan: RescuePlan
): boolean => {
  return plan.status === "PROPOSED";
};

// Check whether a plan can be executed
export const canExecuteRescuePlan = (
  plan: RescuePlan
): boolean => {
  return (
    plan.status === "APPROVED" &&
    isRescueAllocationComplete(plan)
  );
};
</CodeBlock>

এখানে একটি গুরুত্বপূর্ণ বিষয় রাখা হয়েছে: শুধু `PROPOSED` এবং সম্পূর্ণ allocation থাকলেই Approve করা যাবে; শুধু `APPROVED` এবং সম্পূর্ণ allocation থাকলেই Execute করা যাবে। চূড়ান্ত সিদ্ধান্ত অবশ্যই Backend যাচাই করবে।

এখন ফাইলটি তৈরি করে `done` বলো। এরপর Rescue Plan Details Drawer তৈরি করব, যেখানে Replacement Truck, Score, Compatibility এবং Approve/Reject/Execute Workflow থাকবে।

<!-- Original message ID: 7d4bd8a5-843b-4df4-ba8b-3443a1fc3892 -->

### 108. User prompt / input — 2026-12-20 22:44:30 BDT

done

<!-- Original message ID: b16aafa1-c12e-4789-9438-ea5145f12e27 -->

### 109. ChatGPT response — 2026-12-20 22:44:39 BDT

চমৎকার! Rescue API, Types এবং Utility Functions তৈরি হয়েছে।

এবার Rescue Planner-এর সবচেয়ে গুরুত্বপূর্ণ অংশ তৈরি করব—**Rescue Plan Details Drawer**।

এখানে Dispatcher একটি Rescue Plan-এর বিস্তারিত দেখতে পারবে এবং সেখান থেকেই Approve, Reject অথবা Execute করতে পারবে।

## Step 6 — `RescuePlanDetailsDrawer.tsx`

নতুন ফাইল তৈরি করো:

`apps/web/src/components/rescue/RescuePlanDetailsDrawer.tsx`

ফোল্ডার `rescue` না থাকলে আগে তৈরি করে নিও।

সম্পূর্ণ code:

<CodeBlock language="tsx" id="rescue-details-drawer">
import { useState, type FormEvent } from "react";

import {
  X,
  AlertCircle,
  LoaderCircle,
  Truck,
  Package,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Play,
  ClipboardCheck,
  Thermometer,
  Route,
  FileText,
  User,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import {
  useGetRescuePlanByIdQuery,
  useApproveRescuePlanMutation,
  useRejectRescuePlanMutation,
  useExecuteRescuePlanMutation,
} from "../../redux/api/rescueApi";

import {
  rescueStatusLabels,
  rescueStatusStyles,
  formatRescueDate,
  getRescuePlanAge,
  getRescueAllocationPercentage,
  getRescueScoreLabel,
  getRescueScoreStyle,
  getRescueReferenceId,
  getRescueApiErrorMessage,
  getTotalAffectedPallets,
  getTotalAssignedPallets,
  canApproveRescuePlan,
  canRejectRescuePlan,
  canExecuteRescuePlan,
} from "../../utils/rescue.utils";

interface RescuePlanDetailsDrawerProps {
  rescuePlanId: string;
  onClose: () => void;
}

type RescueAction = "approve" | "reject" | "execute" | null;

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

const labelClass = "text-xs font-semibold text-slate-700";

export default function RescuePlanDetailsDrawer({
  rescuePlanId,
  onClose,
}: RescuePlanDetailsDrawerProps) {
  const {
    data: plan,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetRescuePlanByIdQuery(rescuePlanId);

  const [approveRescuePlan, approveState] =
    useApproveRescuePlanMutation();

  const [rejectRescuePlan, rejectState] =
    useRejectRescuePlanMutation();

  const [executeRescuePlan, executeState] =
    useExecuteRescuePlanMutation();

  const [selectedAction, setSelectedAction] =
    useState<RescueAction>(null);

  const [approvedBy, setApprovedBy] = useState("");
  const [rejectedBy, setRejectedBy] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [executedBy, setExecutedBy] = useState("");

  const [submissionError, setSubmissionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isActionLoading =
    approveState.isLoading ||
    rejectState.isLoading ||
    executeState.isLoading;

  const handleSelectAction = (action: RescueAction) => {
    setSelectedAction(action);
    setSubmissionError("");
    setSuccessMessage("");
  };

  const handleActionSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSubmissionError("");
    setSuccessMessage("");

    if (!plan || !selectedAction) {
      return;
    }

    try {
      if (selectedAction === "approve") {
        if (approvedBy.trim().length < 2) {
          setSubmissionError(
            "Approver name must contain at least 2 characters."
          );
          return;
        }

        await approveRescuePlan({
          id: rescuePlanId,
          body: {
            approvedBy: approvedBy.trim(),
          },
        }).unwrap();

        setSuccessMessage(
          "Rescue plan approved successfully."
        );
      }

      if (selectedAction === "reject") {
        if (rejectedBy.trim().length < 2) {
          setSubmissionError(
            "Rejector name must contain at least 2 characters."
          );
          return;
        }

        if (rejectionReason.trim().length < 5) {
          setSubmissionError(
            "Rejection reason must contain at least 5 characters."
          );
          return;
        }

        await rejectRescuePlan({
          id: rescuePlanId,
          body: {
            rejectedBy: rejectedBy.trim(),
            rejectionReason: rejectionReason.trim(),
          },
        }).unwrap();

        setSuccessMessage(
          "Rescue plan rejected successfully."
        );
      }

      if (selectedAction === "execute") {
        if (executedBy.trim().length < 2) {
          setSubmissionError(
            "Executor name must contain at least 2 characters."
          );
          return;
        }

        const result = await executeRescuePlan({
          id: rescuePlanId,
          body: {
            executedBy: executedBy.trim(),
          },
        }).unwrap();

        setSuccessMessage(result.message);
      }

      setSelectedAction(null);

      await refetch();
    } catch (error: unknown) {
      setSubmissionError(
        getRescueApiErrorMessage(error)
      );
    }
  };

  const handleRefresh = () => {
    setSubmissionError("");
    setSuccessMessage("");
    refetch();
  };

  const emergency =
    plan &&
    typeof plan.emergencyId !== "string"
      ? plan.emergencyId
      : null;

  const shipment =
    plan &&
    typeof plan.shipmentId !== "string"
      ? plan.shipmentId
      : null;

  const allocationPercentage = plan
    ? getRescueAllocationPercentage(
        plan.allocatedPallets,
        plan.requiredPallets
      )
    : 0;

  const totalAffectedPallets = plan
    ? getTotalAffectedPallets(plan)
    : 0;

  const totalAssignedPallets = plan
    ? getTotalAssignedPallets(plan)
    : 0;

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close rescue plan details"
        onClick={onClose}
        disabled={isActionLoading}
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="rescue-details-title"
        className="relative flex h-full w-full max-w-3xl flex-col border-l border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <Route size={22} />
            </div>

            <div>
              <h2
                id="rescue-details-title"
                className="text-lg font-bold text-slate-900"
              >
                Rescue Plan Details
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Review assignments and manage rescue operations.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isActionLoading}
            aria-label="Close"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {/* Loading */}
          {isLoading && (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
              <LoaderCircle
                size={32}
                className="animate-spin text-cyan-600"
              />

              <p className="text-sm text-slate-500">
                Loading rescue plan...
              </p>
            </div>
          )}

          {/* Error */}
          {isError && !isLoading && (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <AlertCircle
                size={36}
                className="text-red-500"
              />

              <h3 className="mt-3 font-semibold text-slate-900">
                Failed to load rescue plan
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {getRescueApiErrorMessage(error)}
              </p>

              <button
                type="button"
                onClick={handleRefresh}
                className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white"
              >
                Retry
              </button>
            </div>
          )}

          {/* Plan information */}
          {!isLoading && !isError && plan && (
            <div className="space-y-6">
              {/* Feedback */}
              {submissionError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
                >
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{submissionError}</span>
                </div>
              )}

              {successMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-700"
                >
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{successMessage}</span>
                </div>
              )}

              {/* Plan overview */}
              <section className="rounded-2xl border border-slate-200 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Rescue Plan ID
                    </p>

                    <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900">
                      {plan._id}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                      rescueStatusStyles[plan.status]
                    }`}
                  >
                    {rescueStatusLabels[plan.status]}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Planner Version
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      v{plan.plannerVersion}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Generated
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {formatRescueDate(plan.generatedAt)}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {getRescuePlanAge(plan.generatedAt)}
                    </p>
                  </div>
                </div>
              </section>

              {/* Allocation summary */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Package
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Allocation overview
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Required
                    </p>

                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {plan.requiredPallets}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Allocated
                    </p>

                    <p className="mt-2 text-2xl font-bold text-emerald-700">
                      {plan.allocatedPallets}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Unallocated
                    </p>

                    <p className="mt-2 text-2xl font-bold text-red-600">
                      {plan.unallocatedPallets}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Assignments
                    </p>

                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {plan.assignments.length}
                    </p>
                  </div>
                </div>

                {/* Allocation progress */}
                <div className="mt-4 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-slate-700">
                      Capacity allocation progress
                    </p>

                    <span className="text-sm font-bold text-slate-900">
                      {allocationPercentage.toFixed(0)}%
                    </span>
                  </div>

                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                      style={{
                        width: `${allocationPercentage}%`,
                      }}
                    />
                  </div>

                  <div className="mt-2 flex justify-between text-[10px] text-slate-400">
                    <span>
                      {totalAssignedPallets} assigned pallets
                    </span>

                    <span>
                      {totalAffectedPallets} affected pallets
                    </span>
                  </div>
                </div>
              </section>

              {/* Emergency and shipment */}
              <section className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <ShieldCheck
                      size={17}
                      className="text-red-600"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Emergency
                    </h3>
                  </div>

                  {emergency ? (
                    <>
                      <p className="text-sm font-semibold text-slate-900">
                        {emergency.reason.replaceAll("_", " ")}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        Severity: {emergency.severity}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Status: {emergency.status.replaceAll("_", " ")}
                      </p>

                      <p className="mt-3 break-all text-[10px] text-slate-400">
                        ID: {emergency._id}
                      </p>
                    </>
                  ) : (
                    <p className="break-all text-xs text-slate-500">
                      {getRescueReferenceId(plan.emergencyId)}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Package
                      size={17}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Shipment
                    </h3>
                  </div>

                  {shipment ? (
                    <>
                      <p className="text-sm font-semibold text-slate-900">
                        {shipment.shipmentNumber}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        {shipment.customerName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Priority: {shipment.priority}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Status: {shipment.status.replaceAll("_", " ")}
                      </p>
                    </>
                  ) : (
                    <p className="break-all text-xs text-slate-500">
                      {getRescueReferenceId(plan.shipmentId)}
                    </p>
                  )}
                </div>
              </section>

              {/* Affected trucks */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Truck
                    size={18}
                    className="text-red-600"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Affected trucks
                  </h3>
                </div>

                <div className="space-y-3">
                  {plan.affectedTrucks.map((affected, index) => (
                    <div
                      key={`${getRescueReferenceId(
                        affected.truckId
                      )}-${index}`}
                      className="rounded-xl border border-red-100 bg-red-50/30 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
                            <Truck size={18} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">
                              {affected.truckNumber}
                            </p>

                            <p className="mt-1 truncate text-[10px] text-slate-400">
                              {getRescueReferenceId(
                                affected.truckId
                              )}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                          {affected.palletCount} pallets
                        </span>
                      </div>
                    </div>
                  ))}

                  {plan.affectedTrucks.length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">
                      No affected trucks recorded.
                    </p>
                  )}
                </div>
              </section>

              {/* Replacement assignments */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Route
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Replacement truck assignments
                  </h3>
                </div>

                {plan.assignments.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
                    <Truck
                      size={27}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-2 text-sm font-semibold text-slate-600">
                      No replacement assignments
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      This plan does not contain any truck assignments.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {plan.assignments.map(
                      (assignment, index) => {
                        const truckInfo =
                          typeof assignment.truckId === "string"
                            ? null
                            : assignment.truckId;

                        return (
                          <div
                            key={`${getRescueReferenceId(
                              assignment.truckId
                            )}-${index}`}
                            className="overflow-hidden rounded-2xl border border-slate-200"
                          >
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4">
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                  <Truck size={19} />
                                </div>

                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-slate-900">
                                    {assignment.truckNumber}
                                  </p>

                                  {truckInfo && (
                                    <p className="mt-1 text-xs text-slate-500">
                                      {truckInfo.status.replaceAll("_", " ")}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div
                                className={`shrink-0 rounded-xl px-3 py-2 text-center ${getRescueScoreStyle(
                                  assignment.score
                                )}`}
                              >
                                <p className="text-lg font-bold">
                                  {assignment.score}
                                </p>

                                <p className="text-[9px] font-semibold">
                                  {getRescueScoreLabel(assignment.score)}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
                              <div>
                                <p className="text-[10px] text-slate-400">
                                  Assigned pallets
                                </p>

                                <p className="mt-1 text-sm font-bold text-slate-900">
                                  {assignment.palletCount}
                                </p>
                              </div>

                              <div>
                                <p className="text-[10px] text-slate-400">
                                  Available capacity
                                </p>

                                <p className="mt-1 text-sm font-bold text-slate-900">
                                  {assignment.compatibility.capacityAvailable}
                                </p>
                              </div>

                              <div className="col-span-2 sm:col-span-1">
                                <p className="text-[10px] text-slate-400">
                                  Current hub
                                </p>

                                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                                  <MapPin size={13} className="text-cyan-700" />
                                  {truckInfo?.currentLocation?.hubId ?? "See truck record"}
                                </p>
                              </div>
                            </div>

                            {/* Compatibility */}
                            <div className="space-y-2 border-t border-slate-100 px-4 py-3">
                              <div className="flex items-center gap-2 text-xs">
                                {assignment.compatibility.temperatureCompatible ? (
                                  <CheckCircle2
                                    size={15}
                                    className="text-emerald-600"
                                  />
                                ) : (
                                  <XCircle
                                    size={15}
                                    className="text-red-600"
                                  />
                                )}

                                <Thermometer
                                  size={13}
                                  className="text-slate-400"
                                />

                                <span className="text-slate-600">
                                  Temperature compatible
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-xs">
                                {assignment.compatibility.routeCompatible ? (
                                  <CheckCircle2
                                    size={15}
                                    className="text-emerald-600"
                                  />
                                ) : (
                                  <XCircle
                                    size={15}
                                    className="text-red-600"
                                  />
                                )}

                                <Route
                                  size={13}
                                  className="text-slate-400"
                                />

                                <span className="text-slate-600">
                                  Route compatible
                                </span>
                              </div>
                            </div>

                            {/* Recommendation reasons */}
                            {assignment.reasons.length > 0 && (
                              <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
                                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Recommendation reasons
                                </p>

                                <ul className="space-y-1.5">
                                  {assignment.reasons.map(
                                    (reason, reasonIndex) => (
                                      <li
                                        key={reasonIndex}
                                        className="flex items-start gap-2 text-xs leading-5 text-slate-600"
                                      >
                                        <CheckCircle2
                                          size={13}
                                          className="mt-1 shrink-0 text-emerald-600"
                                        />

                                        {reason}
                                      </li>
                                    )
                                  )}
                                </ul>
                              </div>
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                )}
              </section>

              {/* Approval history */}
              {(plan.approvedAt ||
                plan.rejectedAt ||
                plan.executedAt) && (
                <section className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Clock
                      size={17}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Plan activity history
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {plan.approvedAt && (
                      <div className="flex gap-3">
                        <CheckCircle2
                          size={17}
                          className="mt-0.5 shrink-0 text-emerald-600"
                        />

                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            Approved by {plan.approvedBy}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {formatRescueDate(plan.approvedAt)}
                          </p>
                        </div>
                      </div>
                    )}

                    {plan.rejectedAt && (
                      <div className="flex gap-3">
                        <XCircle
                          size={17}
                          className="mt-0.5 shrink-0 text-red-600"
                        />

                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            Rejected by {plan.rejectedBy}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {formatRescueDate(plan.rejectedAt)}
                          </p>

                          {plan.rejectionReason && (
                            <p className="mt-2 text-xs leading-5 text-slate-600">
                              {plan.rejectionReason}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {plan.executedAt && (
                      <div className="flex gap-3">
                        <Play
                          size={17}
                          className="mt-0.5 shrink-0 text-violet-600"
                        />

                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            Rescue plan executed
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {formatRescueDate(plan.executedAt)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {plan.executionNotes && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <p className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <FileText size={14} />
                        Execution notes
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">
                        {plan.executionNotes}
                      </p>
                    </div>
                  )}
                </section>
              )}

              {/* Action selection */}
              {(canApproveRescuePlan(plan) ||
                canRejectRescuePlan(plan) ||
                canExecuteRescuePlan(plan)) && (
                <section className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <ClipboardCheck
                      size={18}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Dispatcher actions
                    </h3>
                  </div>

                  {!selectedAction ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {canApproveRescuePlan(plan) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("approve")
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-800"
                        >
                          <CheckCircle2 size={16} />
                          Approve plan
                        </button>
                      )}

                      {canRejectRescuePlan(plan) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("reject")
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-xs font-bold text-red-700 transition hover:bg-red-50"
                        >
                          <XCircle size={16} />
                          Reject plan
                        </button>
                      )}

                      {canExecuteRescuePlan(plan) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("execute")
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-violet-800 sm:col-span-2"
                        >
                          <Play size={16} />
                          Execute approved plan
                        </button>
                      )}
                    </div>
                  ) : (
                    <form
                      onSubmit={handleActionSubmit}
                      className="space-y-4"
                    >
                      {/* Approve form */}
                      {selectedAction === "approve" && (
                        <>
                          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                            <p className="text-xs leading-5 text-emerald-800">
                              You are approving a complete rescue allocation.
                              Review the replacement trucks and pallet counts
                              before continuing.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Approved by

                            <div className="relative">
                              <User
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                              />

                              <input
                                required
                                minLength={2}
                                maxLength={100}
                                value={approvedBy}
                                onChange={(event) =>
                                  setApprovedBy(event.target.value)
                                }
                                disabled={isActionLoading}
                                placeholder="Dispatcher name"
                                className={`${fieldClass} pl-10`}
                              />
                            </div>
                          </label>
                        </>
                      )}

                      {/* Reject form */}
                      {selectedAction === "reject" && (
                        <>
                          <div className="rounded-xl border border-red-100 bg-red-50 p-3">
                            <p className="text-xs leading-5 text-red-800">
                              This will permanently mark this proposed plan
                              as rejected. A rejected plan cannot be approved
                              or executed later.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Rejected by

                            <input
                              required
                              minLength={2}
                              maxLength={100}
                              value={rejectedBy}
                              onChange={(event) =>
                                setRejectedBy(event.target.value)
                              }
                              disabled={isActionLoading}
                              placeholder="Dispatcher name"
                              className={fieldClass}
                            />
                          </label>

                          <label className={labelClass}>
                            Rejection reason

                            <textarea
                              required
                              minLength={5}
                              maxLength={2000}
                              rows={3}
                              value={rejectionReason}
                              onChange={(event) =>
                                setRejectionReason(event.target.value)
                              }
                              disabled={isActionLoading}
                              placeholder="Explain why this plan is being rejected..."
                              className={`${fieldClass} resize-y`}
                            />
                          </label>
                        </>
                      )}

                      {/* Execute form */}
                      {selectedAction === "execute" && (
                        <>
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                            <p className="text-xs leading-5 text-amber-800">
                              Executing the plan changes the shipment's
                              database allocations and reserves replacement
                              truck capacity atomically. The shipment remains
                              DISRUPTED until physical cargo transfer is
                              separately confirmed.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Executed by

                            <input
                              required
                              minLength={2}
                              maxLength={100}
                              value={executedBy}
                              onChange={(event) =>
                                setExecutedBy(event.target.value)
                              }
                              disabled={isActionLoading}
                              placeholder="Dispatcher name"
                              className={fieldClass}
                            />
                          </label>
                        </>
                      )}

                      {/* Form buttons */}
                      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction(null)
                          }
                          disabled={isActionLoading}
                          className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          disabled={isActionLoading}
                          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                            selectedAction === "approve"
                              ? "bg-emerald-700 hover:bg-emerald-800"
                              : selectedAction === "reject"
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-violet-700 hover:bg-violet-800"
                          }`}
                        >
                          {isActionLoading ? (
                            <>
                              <LoaderCircle
                                size={15}
                                className="animate-spin"
                              />

                              Processing...
                            </>
                          ) : (
                            <>
                              {selectedAction === "approve" && (
                                <>
                                  <CheckCircle2 size={15} />
                                  Confirm approval
                                </>
                              )}

                              {selectedAction === "reject" && (
                                <>
                                  <XCircle size={15} />
                                  Confirm rejection
                                </>
                              )}

                              {selectedAction === "execute" && (
                                <>
                                  <Play size={15} />
                                  Execute plan
                                </>
                              )}
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              )}

              {/* Workflow information */}
              {plan.status === "EXECUTED" && (
                <section className="rounded-2xl border border-violet-200 bg-violet-50/50 p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      size={20}
                      className="mt-0.5 shrink-0 text-violet-700"
                    />

                    <div>
                      <h3 className="text-sm font-bold text-violet-900">
                        Database reassignment executed
                      </h3>

                      <p className="mt-2 text-xs leading-5 text-violet-800">
                        Replacement allocations have been recorded. This
                        does not confirm that physical cargo transfer has
                        occurred. The Emergency Management page must be
                        used to confirm the actual physical transfer.
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Created and updated */}
              <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Created
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-700">
                      {formatRescueDate(plan.createdAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Last updated
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-700">
                      {formatRescueDate(plan.updatedAt)}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-7">
          <span className="text-xs text-slate-400">
            Rescue Operations
          </span>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isActionLoading || isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
            <ArrowRight size={14} />
          </button>
        </div>
      </aside>
    </div>
  );
}
</CodeBlock>

এখানে Approve, Reject ও Execute-এর আলাদা confirmation form রয়েছে। Execute-এর পর Physical Transfer Confirmation আলাদা রাখতে হবে—এটি Emergency Management থেকেই সম্পন্ন হবে।

এখন ফাইলটি তৈরি করে `done` বলো। এরপর Rescue Plan Generate Modal তৈরি করব।

<!-- Original message ID: 8ff3756a-7498-40a5-bef8-4a1686cb3bd4 -->

### 110. User prompt / input — 2026-12-20 22:46:01 BDT

done

<!-- Original message ID: 1ec1ad92-550b-4392-975d-4204eda03298 -->

### 111. ChatGPT response — 2026-12-20 22:46:10 BDT

ভালো। এবার **Rescue Plan Generate Modal** তৈরি করব।

এখানে Dispatcher একটি সক্রিয় Emergency নির্বাচন করবে। নির্বাচিত Emergency-এর Shipment `DISRUPTED` হলে Generate Plan করা যাবে। Plan তৈরি হওয়ার পর কতগুলো Pallet allocate হয়েছে এবং কতগুলো বাকি রয়েছে, সেটিও দেখা যাবে।

## Step 7 — `CreateRescuePlanModal.tsx`

নতুন ফাইল তৈরি করো:

`apps/web/src/components/rescue/CreateRescuePlanModal.tsx`

সম্পূর্ণ code:

<CodeBlock language="tsx" id="create-rescue-plan-modal">
import { useState } from "react";

import {
  AlertCircle,
  LoaderCircle,
  X,
  Route,
  ShieldAlert,
  Truck,
  Package,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
} from "lucide-react";

import { useGetEmergenciesQuery } from "../../redux/api/emergencyApi";

import { useGenerateRescuePlanMutation } from "../../redux/api/rescueApi";

import {
  getRescueApiErrorMessage,
  formatRescueDate,
} from "../../utils/rescue.utils";

import {
  emergencySeverityLabels,
  emergencySeverityStyles,
  emergencyStatusLabels,
} from "../../utils/emergency.utils";

import type { Emergency } from "../../redux/types/emergency.types";
import type { RescuePlan } from "../../redux/types/rescue.types";

interface CreateRescuePlanModalProps {
  onClose: () => void;
  onGenerated?: (plan: RescuePlan) => void;
}

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

export default function CreateRescuePlanModal({
  onClose,
  onGenerated,
}: CreateRescuePlanModalProps) {
  const {
    data: emergencyData,
    isLoading: isLoadingEmergencies,
    isError: isEmergencyError,
    error: emergencyError,
  } = useGetEmergenciesQuery({
    page: 1,
    limit: 100,
  });

  const [generateRescuePlan, generateState] =
    useGenerateRescuePlanMutation();

  const emergencies = emergencyData?.emergencies ?? [];

  const [emergencyId, setEmergencyId] = useState("");

  const [generatedPlan, setGeneratedPlan] =
    useState<RescuePlan | null>(null);

  const [submissionError, setSubmissionError] =
    useState("");

  const isGenerating = generateState.isLoading;

  // Only active emergencies with disrupted shipments.
  const eligibleEmergencies = emergencies.filter(
    (emergency) => {
      const shipment =
        typeof emergency.shipmentId === "string"
          ? null
          : emergency.shipmentId;

      const active =
        emergency.status === "REPORTED" ||
        emergency.status === "INVESTIGATING" ||
        emergency.status === "ACTION_REQUIRED";

      return (
        active &&
        shipment?.status === "DISRUPTED"
      );
    }
  );

  const selectedEmergency: Emergency | undefined =
    eligibleEmergencies.find(
      (emergency) => emergency._id === emergencyId
    );

  const selectedShipment =
    selectedEmergency &&
    typeof selectedEmergency.shipmentId !== "string"
      ? selectedEmergency.shipmentId
      : null;

  const affectedPallets =
    selectedEmergency?.affectedTrucks.reduce(
      (total, truck) => total + truck.palletCount,
      0
    ) ?? 0;

  const handleGenerate = async () => {
    setSubmissionError("");

    if (!emergencyId) {
      setSubmissionError(
        "Please select an emergency first."
      );
      return;
    }

    try {
      const plan = await generateRescuePlan({
        emergencyId,
      }).unwrap();

      setGeneratedPlan(plan);

      onGenerated?.(plan);
    } catch (error: unknown) {
      setSubmissionError(
        getRescueApiErrorMessage(error)
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-3 sm:p-6">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        disabled={isGenerating}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-rescue-title"
        className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <Route size={22} />
            </div>

            <div>
              <h2
                id="create-rescue-title"
                className="text-lg font-bold text-slate-900"
              >
                Generate Rescue Plan
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Generate replacement truck recommendations for an emergency.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            aria-label="Close"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        {/* Content */}
        <div className="custom-scrollbar max-h-[68vh] space-y-6 overflow-y-auto px-6 py-6">
          {/* API error */}
          {isEmergencyError && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0"
              />

              <span>
                {getRescueApiErrorMessage(emergencyError)}
              </span>
            </div>
          )}

          {/* Generation error */}
          {submissionError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
            >
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0"
              />

              <span>{submissionError}</span>
            </div>
          )}

          {/* Generated plan result */}
          {generatedPlan ? (
            <div className="space-y-5">
              <div
                className={`rounded-2xl border p-5 ${
                  generatedPlan.status === "PROPOSED"
                    ? "border-emerald-200 bg-emerald-50/60"
                    : "border-amber-200 bg-amber-50/60"
                }`}
              >
                <div className="flex items-start gap-3">
                  {generatedPlan.status === "PROPOSED" ? (
                    <CheckCircle2
                      size={24}
                      className="shrink-0 text-emerald-700"
                    />
                  ) : (
                    <AlertTriangle
                      size={24}
                      className="shrink-0 text-amber-700"
                    />
                  )}

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {generatedPlan.status === "PROPOSED"
                        ? "Rescue recommendation generated"
                        : "Incomplete rescue recommendation"}
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-slate-600">
                      {generatedPlan.status === "PROPOSED"
                        ? "A complete replacement allocation has been generated. Review the plan before approving it."
                        : "There is insufficient compatible capacity for a complete allocation. Review the unallocated pallets before taking further action."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Result metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Required
                  </p>

                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {generatedPlan.requiredPallets}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Allocated
                  </p>

                  <p className="mt-2 text-2xl font-bold text-emerald-700">
                    {generatedPlan.allocatedPallets}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Remaining
                  </p>

                  <p className="mt-2 text-2xl font-bold text-red-600">
                    {generatedPlan.unallocatedPallets}
                  </p>
                </div>
              </div>

              {/* Assignments */}
              <section>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Recommended replacement trucks
                </h3>

                {generatedPlan.assignments.length > 0 ? (
                  <div className="space-y-2">
                    {generatedPlan.assignments.map(
                      (assignment, index) => (
                        <div
                          key={`${assignment.truckNumber}-${index}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                              <Truck size={18} />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {assignment.truckNumber}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {assignment.palletCount} pallets assigned
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-lg font-bold text-emerald-700">
                              {assignment.score}
                            </p>

                            <p className="text-[10px] text-slate-400">
                              Score
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">
                    No compatible replacement trucks found.
                  </p>
                )}
              </section>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-700">
                  Plan information
                </p>

                <p className="mt-2 break-all font-mono text-xs text-slate-500">
                  {generatedPlan._id}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Generated: {formatRescueDate(generatedPlan.generatedAt)}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Emergency selection */}
              <section>
                <div className="mb-4 flex items-center gap-2">
                  <ShieldAlert
                    size={18}
                    className="text-red-600"
                  />

                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Select an emergency
                  </h3>
                </div>

                <label className="text-xs font-semibold text-slate-700">
                  Emergency

                  <select
                    required
                    value={emergencyId}
                    onChange={(event) => {
                      setEmergencyId(event.target.value);
                      setSubmissionError("");
                    }}
                    disabled={
                      isLoadingEmergencies || isGenerating
                    }
                    className={fieldClass}
                  >
                    <option value="">
                      {isLoadingEmergencies
                        ? "Loading emergencies..."
                        : "Select an eligible emergency"}
                    </option>
