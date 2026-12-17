
import mongoose, { Types } from "mongoose";
import Truck from "./truck.model";
import {
  CreateTruckInput,
  UpdateTruckInput,
} from "./truck.validation";

// Create a new truck
const createTruck = async (payload: CreateTruckInput) => {
  const existingTruck = await Truck.findOne({
    truckNumber: payload.truckNumber,
  });

  if (existingTruck) {
    throw new Error("Truck number already exists");
  }

  const truck = await Truck.create(payload);

  return truck;
};

// Get all trucks with pagination and filters
const getAllTrucks = async (
  query: {
    page?: number;
    limit?: number;
    status?: string;
    hubId?: string;
  }
) => {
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

// Get a single truck by ID
const getTruckById = async (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error("Invalid truck ID");
  }

  const truck = await Truck.findOne({
    _id: id,
    isActive: true,
  });

  if (!truck) {
    throw new Error("Truck not found");
  }

  return truck;
};

// Update truck information
const updateTruck = async (
  id: string,
  payload: UpdateTruckInput
) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error("Invalid truck ID");
  }

  const truck = await Truck.findOne({
    _id: id,
    isActive: true,
  });

  if (!truck) {
    throw new Error("Truck not found");
  }

  const updatedData = {
    ...truck.toObject(),
    ...payload,
    temperatureRange:
      payload.temperatureRange ?? truck.temperatureRange,
    currentLocation:
      payload.currentLocation ?? truck.currentLocation,
  };

  const totalCapacity =
    payload.totalCapacity ?? truck.totalCapacity;

  const availableCapacity =
    payload.availableCapacity ?? truck.availableCapacity;

  const reservedCapacity =
    payload.reservedCapacity ?? truck.reservedCapacity;

  if (availableCapacity + reservedCapacity > totalCapacity) {
    throw new Error(
      "Available and reserved capacity cannot exceed total capacity"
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
      throw new Error("Truck number already exists");
    }
  }

  Object.assign(updatedData, payload);

  truck.set(updatedData);

  await truck.save();

  return truck;
};

// Soft delete a truck
const deleteTruck = async (id: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error("Invalid truck ID");
  }

  const truck = await Truck.findOne({
    _id: id,
    isActive: true,
  });

  if (!truck) {
    throw new Error("Truck not found");
  }

  if (truck.reservedCapacity > 0) {
    throw new Error(
      "Cannot delete a truck with reserved cargo capacity"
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
