
import { Request, Response, NextFunction } from "express";

import ShipmentAllocationService from "./shipment.allocation.service";

class ShipmentAllocationController {
  // GET /api/shipments/:id/compatible-trucks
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

  // POST /api/shipments/:id/allocate
  allocateShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const shipment =
        await ShipmentAllocationService.allocateShipment(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Shipment allocated successfully",
        data: shipment,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new ShipmentAllocationController();
