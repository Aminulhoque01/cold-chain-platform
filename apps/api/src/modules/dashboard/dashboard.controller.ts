
import { Request, Response, NextFunction } from "express";

import DashboardService from "./dashboard.service";

class DashboardController {
  // GET /api/dashboard/summary
  getDashboardSummary = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const summary =
        await DashboardService.getDashboardSummary();

      res.status(200).json({
        success: true,
        message: "Dashboard summary retrieved successfully",
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new DashboardController();
