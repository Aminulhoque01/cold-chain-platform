
import { Request, Response, NextFunction } from "express";

import ShipmentAllocationService from "./shipment.allocation.service";

class ShipmentAllocationController {
  findCompatibleTrucks = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const trucks =
        await ShipmentAllocationService.findCompatibleTrucks(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Compatible trucks retrieved successfully",
        data: trucks,
      });
    } catch (error) {
      next(error);
    }
  };

  allocateShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const idempotencyKey = res.locals.idempotencyKey as string;

      const result =
        await ShipmentAllocationService.allocateShipment(
          req.params.id as string,
          idempotencyKey
        );

      res.status(result.statusCode).json(result.body);
    } catch (error) {
      next(error);
    }
  };
}

export default new ShipmentAllocationController();
