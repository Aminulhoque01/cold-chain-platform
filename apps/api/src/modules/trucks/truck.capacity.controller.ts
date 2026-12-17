
import { Request, Response, NextFunction } from "express";

import TruckCapacityService from "./truck.capacity.service";

const reserveCapacity = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const truck = await TruckCapacityService.reserveCapacity({
      truckId: req.params.id as string,
      quantity: req.body.quantity,
    });

    res.status(200).json({
      success: true,
      message: "Truck capacity reserved successfully",
      data: truck,
    });
  } catch (error) {
    next(error);
  }
};

const releaseCapacity = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const truck = await TruckCapacityService.releaseCapacity({
      truckId: req.params.id as string,
      quantity: req.body.quantity,
    });

    res.status(200).json({
      success: true,
      message: "Truck capacity released successfully",
      data: truck,
    });
  } catch (error) {
    next(error);
  }
};

const TruckCapacityController = {
  reserveCapacity,
  releaseCapacity,
};

export default TruckCapacityController;
