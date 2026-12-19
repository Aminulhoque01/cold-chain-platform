
import { Types } from "mongoose";

import Truck from "./truck.model";
import { TruckStatus } from "./truck.interface";
import AppError from "../../utils/AppError";

interface IReserveCapacityPayload {
  truckId: string;
  quantity: number;
}

interface IReleaseCapacityPayload {
  truckId: string;
  quantity: number;
}

// Validate common capacity request data
const validateCapacityPayload = (
  truckId: string,
  quantity: number
): void => {
  if (!Types.ObjectId.isValid(truckId)) {
    throw new AppError("Invalid truck ID", 400);
  }

  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new AppError(
      "Quantity must be a positive safe integer",
      400
    );
  }
};

// Atomically reserve truck capacity
const reserveCapacity = async ({
  truckId,
  quantity,
}: IReserveCapacityPayload) => {
  validateCapacityPayload(truckId, quantity);

  const truck = await Truck.findOneAndUpdate(
    {
      _id: new Types.ObjectId(truckId),
      isActive: true,
      status: TruckStatus.AVAILABLE,
      availableCapacity: { $gte: quantity },
    },
    {
      $inc: {
        availableCapacity: -quantity,
        reservedCapacity: quantity,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!truck) {
    throw new AppError(
      "Truck not found, inactive, unavailable, or insufficient capacity",
      409
    );
  }

  return truck;
};

// Atomically release reserved truck capacity
const releaseCapacity = async ({
  truckId,
  quantity,
}: IReleaseCapacityPayload) => {
  validateCapacityPayload(truckId, quantity);

  const truck = await Truck.findOneAndUpdate(
    {
      _id: new Types.ObjectId(truckId),
      isActive: true,
      reservedCapacity: { $gte: quantity },
    },
    {
      $inc: {
        availableCapacity: quantity,
        reservedCapacity: -quantity,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  );

  if (!truck) {
    throw new AppError(
      "Truck not found, inactive, or insufficient reserved capacity",
      409
    );
  }

  return truck;
};

const TruckCapacityService = {
  reserveCapacity,
  releaseCapacity,
};

export default TruckCapacityService;
