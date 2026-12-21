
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
