
import { Request, Response, NextFunction } from "express";

import ShipmentService from "./shipment.service";
import ShipmentLifecycleService from "./shipment.lifecycle.service";

class ShipmentController {
  // POST /api/shipments
  createShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const shipment = await ShipmentService.createShipment(req.body);

      res.status(201).json({
        success: true,
        message: "Shipment created successfully",
        data: shipment,
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/shipments
  getAllShipments = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const shipments = await ShipmentService.getAllShipments();

      res.status(200).json({
        success: true,
        message: "Shipments retrieved successfully",
        data: shipments,
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/shipments/:id
  getShipmentById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const shipment = await ShipmentService.getShipmentById(
        req.params.id as string
      );

      res.status(200).json({
        success: true,
        message: "Shipment retrieved successfully",
        data: shipment,
      });
    } catch (error) {
      next(error);
    }
  };

  // PATCH /api/shipments/:id/cancel
  cancelShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await ShipmentLifecycleService.cancelShipment(
          req.params.id as string,
          req.body
        );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  // PATCH /api/shipments/:id/deliver
  deliverShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await ShipmentLifecycleService.deliverShipment(
          req.params.id as string,
          req.body
        );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new ShipmentController();
