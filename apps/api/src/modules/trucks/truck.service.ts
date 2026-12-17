
import { Types } from "mongoose";

import Truck from "./truck.model";
import { CreateTruckInput, UpdateTruckInput } from "./truck.validation";
import { AppError } from "../../middlewares/error.middleware";

// Create Truck
const createTruck = async (payload: CreateTruckInput) => {
  const existingTruck = await Truck.findOne({
    truckNumber: payload.truckNumber,
  });

  if (existingTruck) {
    throw new AppError("Truck number already exists", 409);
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

  if (query.status) filter.status = query.status;
  if (query.hubId) filter["currentLocation.hubId"] = query.hubId;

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

  const totalCapacity =
    payload.totalCapacity ?? truck.totalCapacity;

  const availableCapacity =
    payload.availableCapacity ?? truck.availableCapacity;

  const reservedCapacity =
    payload.reservedCapacity ?? truck.reservedCapacity;

  if (availableCapacity + reservedCapacity > totalCapacity) {
    throw new AppError(
      "Available and reserved capacity cannot exceed total capacity",
      400
    );
  }

  if (
    payload.truckNumber &&
    payload.truckNumber !== truck.truckNumber
  ) {
    const duplicate = await Truck.findOne({
      truckNumber: payload.truckNumber,
      _id: { $ne: id },
    });

    if (duplicate) {
      throw new AppError("Truck number already exists", 409);
    }
  }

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

  if (truck.reservedCapacity > 0) {
    throw new AppError(
      "Cannot delete a truck with reserved cargo capacity",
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
