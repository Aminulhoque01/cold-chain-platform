
import type { QueryFilter } from "mongoose";

import Emergency from "./emergency.model";
import Shipment from "../shipments/shipment.model";

import type { IEmergency } from "./emergency.interface";

interface EmergencyQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  severity?: string;
}

const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

class EmergencyQueryService {
  async getAllEmergencies(query: EmergencyQuery) {
    const page = Math.max(
      1,
      Math.floor(Number(query.page) || 1)
    );

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(query.limit) || 10))
    );

    const skip = (page - 1) * limit;

    const filter: QueryFilter<IEmergency> = {};

    // Status filter
    if (query.status?.trim()) {
      filter.status = query.status.trim() as IEmergency["status"];
    }

    // Severity filter
    if (query.severity?.trim()) {
      filter.severity = query.severity.trim() as IEmergency["severity"];
    }

    // Global search
    if (query.search?.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(query.search.trim()),
        "i"
      );

      // Search shipment number and customer name
      const matchingShipmentIds = await Shipment.find({
        $or: [
          { shipmentNumber: searchRegex },
          { customerName: searchRegex },
        ],
      })
        .select("_id")
        .distinct("_id");

      const searchConditions: QueryFilter<IEmergency>[] = [
        { description: searchRegex },
        { reportedBy: searchRegex },
        { reason: searchRegex },
        { severity: searchRegex },
        { status: searchRegex },
        {
          "affectedTrucks.truckNumber": searchRegex,
        },
      ];

      if (matchingShipmentIds.length > 0) {
        searchConditions.push({
          shipmentId: {
            $in: matchingShipmentIds,
          },
        });
      }

      // Search by Emergency MongoDB ID
      if (/^[0-9a-fA-F]{24}$/.test(query.search.trim())) {
        searchConditions.push({
          _id: query.search.trim(),
        });
      }

      filter.$or = searchConditions;
    }

    const [emergencies, total] = await Promise.all([
      Emergency.find(filter)
        .populate(
          "shipmentId",
          "shipmentNumber customerName status priority"
        )
        .populate(
          "affectedTrucks.truckId",
          "truckNumber status currentLocation"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Emergency.countDocuments(filter),
    ]);

    return {
      emergencies,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export default new EmergencyQueryService();
