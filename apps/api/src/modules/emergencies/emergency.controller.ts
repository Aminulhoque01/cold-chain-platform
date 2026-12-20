
import { Request, Response, NextFunction } from "express";

import EmergencyService from "./emergency.service";
import EmergencyQueryService from "./emergency.query.service";

import {
  confirmPhysicalTransferSchema,
} from "./emergency.validation";

class EmergencyController {
  // Create emergency
  createEmergency = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const emergency = await EmergencyService.createEmergency(
        req.body
      );

      res.status(201).json({
        success: true,
        message: "Emergency reported successfully",
        data: emergency,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all emergencies with pagination and filters
  getAllEmergencies = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await EmergencyQueryService.getAllEmergencies({
          page: Number(req.query.page) || 1,
          limit: Number(req.query.limit) || 10,
          search: req.query.search as string | undefined,
          status: req.query.status as string | undefined,
          severity: req.query.severity as string | undefined,
        });

      res.status(200).json({
        success: true,
        message: "Emergencies retrieved successfully",
        data: result.emergencies,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get emergency by ID
  getEmergencyById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const emergency = await EmergencyService.getEmergencyById(
        req.params.id as string
      );

      res.status(200).json({
        success: true,
        message: "Emergency retrieved successfully",
        data: emergency,
      });
    } catch (error) {
      next(error);
    }
  };

  // Update emergency
  updateEmergency = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const emergency = await EmergencyService.updateEmergency(
        req.params.id as string,
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Emergency updated successfully",
        data: emergency,
      });
    } catch (error) {
      next(error);
    }
  };

  // Confirm physical cargo transfer
  confirmPhysicalTransfer = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validation = confirmPhysicalTransferSchema.safeParse(
        req.body
      );

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        });
        return;
      }

      const result =
        await EmergencyService.confirmPhysicalTransfer(
          req.params.id as string,
          validation.data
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

export default new EmergencyController();
