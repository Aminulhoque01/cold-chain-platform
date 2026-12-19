
import { Request, Response, NextFunction } from "express";

import EmergencyService from "./emergency.service";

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
}

export default new EmergencyController();
