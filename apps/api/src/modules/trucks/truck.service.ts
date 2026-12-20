
import { Types } from "mongoose";

import Truck from "./truck.model";
import {
  CreateTruckInput,
  UpdateTruckInput,
} from "./truck.validation";

import TruckCapacityReservation from "./truck-capacity-reservation.model";

import AppError from "../../utils/AppError";

// Escape special regex characters
const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Check whether a truck has active shipment-owned reservations
const hasActiveReservations = async (
  truckId: Types.ObjectId
): Promise<boolean> => {
  const reservation = await TruckCapacityReservation.exists({
    truckId,
    reservedPallets: { $gt: 0 },
  });

  return reservation !== null;
};

// Create Truck
const createTruck = async (payload: CreateTruckInput) => {
  const normalizedTruckNumber = payload.truckNumber
    .trim()
    .toUpperCase();

  // Case-insensitive duplicate check
  const existingTruck = await Truck.findOne({
    truckNumber: normalizedTruckNumber,
  });

  if (existingTruck) {
    throw new AppError("Truck number already exists", 409);
  }

  // A new truck must start with full available capacity.
  if (
    payload.availableCapacity !== payload.totalCapacity ||
    (payload.reservedCapacity ?? 0) !== 0
  ) {
    throw new AppError(
      "A new truck must start with full available capacity and zero reserved capacity",
      400
    );
  }

  // Current hub must be included in its configured route.
  if (
    !payload.routeHubIds.includes(
      payload.currentLocation.hubId
    )
  ) {
    throw new AppError(
      "Current location must exist in the truck route",
      400
    );
  }

  try {
    const truck = await Truck.create({
      ...payload,
      truckNumber: normalizedTruckNumber,
      currentLocation: {
        ...payload.currentLocation,
        hubId: payload.currentLocation.hubId
          .trim()
          .toUpperCase(),
      },
      routeHubIds: payload.routeHubIds.map((hubId) =>
        hubId.trim().toUpperCase()
      ),
    });

    return truck;
  } catch (error) {
    // Handle duplicate-key race conditions.
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError("Truck number already exists", 409);
    }

    throw error;
  }
};

// Get All Trucks
const getAllTrucks = async (query: {
  page?: number;
  limit?: number;
  status?: string;
  hubId?: string;
  search?: string;
}) => {
  const page = Math.max(1, query.page || 1);

  const limit = Math.min(
    100,
    Math.max(1, query.limit || 10)
  );

  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    isActive: true,
  };

  if (query.status) {
    filter.status = query.status;
  }

  // Exact current hub filter (case-insensitive)
  if (query.hubId?.trim()) {
    const hubRegex = new RegExp(
      `^${escapeRegex(query.hubId.trim())}$`,
      "i"
    );

    filter["currentLocation.hubId"] = hubRegex;
  }

  // General search: truck number, current hub or route hub
  if (query.search?.trim()) {
    const searchRegex = new RegExp(
      escapeRegex(query.search.trim()),
      "i"
    );

    filter.$or = [
      { truckNumber: searchRegex },
      { "currentLocation.hubId": searchRegex },
      { routeHubIds: searchRegex },
    ];
  }

  const [trucks, total] = await Promise.all([
    Truck.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Truck.countDocuments(filter),
  ]);

  return {
    trucks,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get Truck By ID
const getTruckById = async (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid truck ID", 400);
  }

  const truck = await Truck.findOne({
    _id: id,
    isActive: true,
  });

  if (!truck) {
    throw new AppError("Truck not found", 404);
  }

  return truck;
};

// Update Truck
const updateTruck = async (
  id: string,
  payload: UpdateTruckInput
) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid truck ID", 400);
  }

  const truck = await Truck.findOne({
    _id: id,
    isActive: true,
  });

  if (!truck) {
    throw new AppError("Truck not found", 404);
  }

  const rawPayload = payload as Record<string, unknown>;

  // Capacity fields cannot be changed through this endpoint.
  const forbiddenCapacityFields = [
    "totalCapacity",
    "availableCapacity",
    "reservedCapacity",
  ];

  const attemptedCapacityUpdate =
    forbiddenCapacityFields.some((field) =>
      Object.prototype.hasOwnProperty.call(
        rawPayload,
        field
      )
    );

  if (attemptedCapacityUpdate) {
    throw new AppError(
      "Truck capacity cannot be modified through the general update endpoint. Use the capacity reservation service.",
      400
    );
  }

  if (Object.keys(rawPayload).length === 0) {
    throw new AppError(
      "At least one truck field must be provided",
      400
    );
  }

  const hasReservations = await hasActiveReservations(
    truck._id as Types.ObjectId
  );

  // Prevent deactivation while reservations exist.
  if (payload.isActive === false) {
    if (
      truck.reservedCapacity > 0 ||
      hasReservations
    ) {
      throw new AppError(
        "Cannot deactivate a truck with active shipment reservations",
        409
      );
    }
  }

  // Normalize truck number.
  if (payload.truckNumber) {
    payload.truckNumber = payload.truckNumber
      .trim()
      .toUpperCase();

    if (
      payload.truckNumber !== truck.truckNumber.toUpperCase()
    ) {
      if (
        truck.reservedCapacity > 0 ||
        hasReservations
      ) {
        throw new AppError(
          "Cannot change truck number while shipment reservations exist",
          409
        );
      }

      const duplicate = await Truck.findOne({
        truckNumber: payload.truckNumber,
        _id: { $ne: id },
      });

      if (duplicate) {
        throw new AppError(
          "Truck number already exists",
          409
        );
      }
    }
  }

  // Normalize location and route hub IDs.
  if (payload.currentLocation) {
    payload.currentLocation.hubId =
      payload.currentLocation.hubId
        .trim()
        .toUpperCase();
  }

  if (payload.routeHubIds) {
    payload.routeHubIds = payload.routeHubIds.map(
      (hubId) => hubId.trim().toUpperCase()
    );
  }

  const effectiveRoute =
    payload.routeHubIds ?? truck.routeHubIds;

  const effectiveCurrentHub =
    payload.currentLocation?.hubId ??
    truck.currentLocation.hubId;

  // Current hub must remain part of the route.
  if (!effectiveRoute.includes(effectiveCurrentHub)) {
    throw new AppError(
      "Current location must exist in the truck route",
      400
    );
  }

  // Prevent route changes while reservations exist.
  if (payload.routeHubIds !== undefined) {
    const routeChanged =
      JSON.stringify(payload.routeHubIds) !==
      JSON.stringify(truck.routeHubIds);

    if (
      routeChanged &&
      (truck.reservedCapacity > 0 || hasReservations)
    ) {
      throw new AppError(
        "Cannot change truck route while shipment reservations exist",
        409
      );
    }
  }

  // Prevent changing temperature capability while cargo is reserved.
  if (payload.temperatureRange !== undefined) {
    const temperatureRangeChanged =
      payload.temperatureRange.minCelsius !==
        truck.temperatureRange.minCelsius ||
      payload.temperatureRange.maxCelsius !==
        truck.temperatureRange.maxCelsius;

    if (
      temperatureRangeChanged &&
      (truck.reservedCapacity > 0 || hasReservations)
    ) {
      throw new AppError(
        "Cannot change truck temperature range while reserved cargo exists",
        409
      );
    }
  }

  // Apply update and validate through Mongoose.
  truck.set(payload);

  await truck.save();

  return truck;
};

// Soft Delete Truck
const deleteTruck = async (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new AppError("Invalid truck ID", 400);
  }

  const truck = await Truck.findOne({
    _id: id,
    isActive: true,
  });

  if (!truck) {
    throw new AppError("Truck not found", 404);
  }

  const hasReservations = await hasActiveReservations(
    truck._id as Types.ObjectId
  );

  if (
    truck.reservedCapacity > 0 ||
    hasReservations
  ) {
    throw new AppError(
      "Cannot delete a truck with active shipment capacity reservations",
      409
    );
  }

  truck.isActive = false;

  await truck.save();

  return {
    message: "Truck deleted successfully",
  };
};

const TruckService = {
  createTruck,
  getAllTrucks,
  getTruckById,
  updateTruck,
  deleteTruck,
};

export default TruckService;
