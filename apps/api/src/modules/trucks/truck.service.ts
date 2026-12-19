
import { Types } from "mongoose";

import Truck from "./truck.model";
import { CreateTruckInput, UpdateTruckInput } from "./truck.validation";

import TruckCapacityReservation from "./truck-capacity-reservation.model";

import AppError from "../../utils/AppError";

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
  const existingTruck = await Truck.findOne({
    truckNumber: payload.truckNumber,
  });

  if (existingTruck) {
    throw new AppError("Truck number already exists", 409);
  }

  // Defense in depth: a new truck cannot start with reservations.
  if (
    payload.availableCapacity !== payload.totalCapacity ||
    (payload.reservedCapacity ?? 0) !== 0
  ) {
    throw new AppError(
      "A new truck must start with full available capacity and zero reserved capacity",
      400
    );
  }

  try {
    const truck = await Truck.create(payload);
    return truck;
  } catch (error) {
    // Handles duplicate-key race conditions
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
}) => {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, Math.max(1, query.limit || 10));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    isActive: true,
  };

  if (query.status) {
    filter.status = query.status;
  }

  if (query.hubId) {
    filter["currentLocation.hubId"] = query.hubId;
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

  // Defense in depth: capacity must never be changed through
  // the general truck update service.
  const rawPayload = payload as Record<string, unknown>;

  const forbiddenCapacityFields = [
    "totalCapacity",
    "availableCapacity",
    "reservedCapacity",
  ];

  const attemptedCapacityUpdate =
    forbiddenCapacityFields.some((field) =>
      Object.prototype.hasOwnProperty.call(rawPayload, field)
    );

  if (attemptedCapacityUpdate) {
    throw new AppError(
      "Truck capacity cannot be modified through the general update endpoint. Use the capacity reservation service.",
      400
    );
  }

  // Prevent empty updates.
  if (Object.keys(rawPayload).length === 0) {
    throw new AppError(
      "At least one truck field must be provided",
      400
    );
  }

  const hasReservations = await hasActiveReservations(
    truck._id as Types.ObjectId
  );

  // Prevent deactivation while shipment capacity is reserved.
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

  // Prevent truck number changes while allocations refer to it.
  if (
    payload.truckNumber &&
    payload.truckNumber.trim().toUpperCase() !==
      truck.truckNumber.toUpperCase()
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
      throw new AppError("Truck number already exists", 409);
    }
  }

  // Prevent route changes while shipments are allocated.
  if (
    payload.routeHubIds !== undefined &&
    truck.reservedCapacity > 0
  ) {
    const routeChanged =
      JSON.stringify(payload.routeHubIds) !==
      JSON.stringify(truck.routeHubIds);

    if (routeChanged) {
      throw new AppError(
        "Cannot change truck route while reserved cargo exists",
        409
      );
    }
  }

  // Also protect route changes using ledger ownership.
  if (
    payload.routeHubIds !== undefined &&
    hasReservations
  ) {
    const routeChanged =
      JSON.stringify(payload.routeHubIds) !==
      JSON.stringify(truck.routeHubIds);

    if (routeChanged) {
      throw new AppError(
        "Cannot change truck route while shipment reservations exist",
        409
      );
    }
  }

  // Prevent changing temperature capability while cargo is reserved.
  if (
    payload.temperatureRange !== undefined
  ) {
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

  // Current hub must remain part of the configured route.
  if (
    payload.currentLocation !== undefined
  ) {
    const effectiveRoute =
      payload.routeHubIds ?? truck.routeHubIds;

    if (
      !effectiveRoute.includes(
        payload.currentLocation.hubId
      )
    ) {
      throw new AppError(
        "Current location must exist in the truck route",
        400
      );
    }
  }

  // Sensor temperature updates remain allowed.
  // Operational status updates also remain available.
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