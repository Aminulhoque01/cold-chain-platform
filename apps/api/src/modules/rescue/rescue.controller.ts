
import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import RescuePlanService from "./rescue-plan.service";
import RescueExecutionService from "./rescue-execution.service";

class RescueController {
  // Generate rescue plan
  generateRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await RescuePlanService.generateRescuePlan(
        req.body.emergencyId
      );

      res.status(201).json({
        success: true,
        message: result.message,
        data: result.rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Approve rescue plan
  approveRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan = await RescuePlanService.approveRescuePlan(
        req.params.id as string,
        req.body.approvedBy
      );

      res.status(200).json({
        success: true,
        message: "Rescue plan approved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Reject rescue plan
  rejectRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan = await RescuePlanService.rejectRescuePlan(
        req.params.id as string,
        req.body.rejectedBy,
        req.body.rejectionReason
      );

      res.status(200).json({
        success: true,
        message: "Rescue plan rejected successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Execute approved rescue plan
  executeRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescueExecutionService.executeRescuePlan(
          req.params.id as string,
          req.body.executedBy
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

  // Get all rescue plans
  getAllRescuePlans: RequestHandler = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlans =
        await RescuePlanService.getAllRescuePlans();

      res.status(200).json({
        success: true,
        message: "Rescue plans retrieved successfully",
        data: rescuePlans,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plan by ID
  getRescuePlanById: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan =
        await RescuePlanService.getRescuePlanById(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Rescue plan retrieved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plans by emergency ID
  getRescuePlansByEmergency: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlans =
        await RescuePlanService.getRescuePlansByEmergency(
          req.params.emergencyId as string
        );

      res.status(200).json({
        success: true,
        message: "Emergency rescue plans retrieved successfully",
        data: rescuePlans,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new RescueController();
