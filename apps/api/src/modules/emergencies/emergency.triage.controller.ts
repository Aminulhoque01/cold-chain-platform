
import { Request, Response, NextFunction } from "express";

import EmergencyTriageService from "./emergency.triage.service";

class EmergencyTriageController {
  getTriageQueue = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const triageQueue =
        await EmergencyTriageService.getTriageQueue();

      res.status(200).json({
        success: true,
        message: "Emergency triage queue retrieved successfully",
        data: triageQueue,
        pagination: {
          total: triageQueue.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new EmergencyTriageController();
