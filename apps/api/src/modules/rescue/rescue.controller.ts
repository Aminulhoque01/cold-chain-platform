
import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import RescuePlanService from "./rescue-plan.service";
import RescueExecutionService from "./rescue-execution.service";
import RescueQueryService from "./rescue.query.service";

class RescueController {
  // Generate rescue plan
  generateRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescuePlanService.generateRescuePlan(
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
      const rescuePlan =
        await RescuePlanService.approveRescuePlan(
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
      const rescuePlan =
        await RescuePlanService.rejectRescuePlan(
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

  // Get all rescue plans with pagination and filters
  getAllRescuePlans: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescueQueryService.getAllRescuePlans({
          page: Number(req.query.page) || 1,
          limit: Number(req.query.limit) || 10,
          search: req.query.search as string | undefined,
          status: req.query.status as string | undefined,
        });

      res.status(200).json({
        success: true,
        message: "Rescue plans retrieved successfully",
        data: result.rescuePlans,
        pagination: result.pagination,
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

  // Get rescue plans by emergency ID with pagination
  getRescuePlansByEmergency: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescueQueryService.getRescuePlansByEmergency(
          req.params.emergencyId as string,
          {
            page: Number(req.query.page) || 1,
            limit: Number(req.query.limit) || 10,
            search: req.query.search as string | undefined,
            status: req.query.status as string | undefined,
          }
        );

      res.status(200).json({
        success: true,
        message: "Emergency rescue plans retrieved successfully",
        data: result.rescuePlans,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new RescueController();
