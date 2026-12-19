
 

import { Request, Response, NextFunction } from "express";

import EmergencyService from "./emergency.service";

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
      const emergency = await EmergencyService.createEmergency(req.body);

      res.status(201).json({
        success: true,
        message: "Emergency reported successfully",
        data: emergency,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all emergencies
  getAllEmergencies = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const emergencies = await EmergencyService.getAllEmergencies();

      res.status(200).json({
        success: true,
        message: "Emergencies retrieved successfully",
        data: emergencies,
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

      const result = await EmergencyService.confirmPhysicalTransfer(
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

