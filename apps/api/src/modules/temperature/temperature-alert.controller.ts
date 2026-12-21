
import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import TemperatureAlertService from "./temperature-alert.service";

import {
  acknowledgeTemperatureAlertSchema,
  resolveTemperatureAlertSchema,
  getTemperatureAlertsQuerySchema,
} from "./temperature-alert.validation";

class TemperatureAlertController {
  // =========================================
  // GET ALL TEMPERATURE ALERTS
  // =========================================
  getTemperatureAlerts: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const query = getTemperatureAlertsQuerySchema.parse(
        req.query
      );

      const result =
        await TemperatureAlertService.getTemperatureAlerts(
          query
        );

      res.status(200).json({
        success: true,
        message: "Temperature alerts retrieved successfully",
        data: result.alerts,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  // =========================================
  // GET TEMPERATURE ALERT BY ID
  // =========================================
  getTemperatureAlertById: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const alert = 
        await TemperatureAlertService.getTemperatureAlertById(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Temperature alert retrieved successfully",
        data: alert,
      });
    } catch (error) {
      next(error);
    }
  };

  // =========================================
  // ACKNOWLEDGE TEMPERATURE ALERT
  // =========================================
  acknowledgeTemperatureAlert: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validatedData =
        acknowledgeTemperatureAlertSchema.parse(req.body);

      const alert =
        await TemperatureAlertService.acknowledgeTemperatureAlert(
          req.params.id as string,
          validatedData
        );

      res.status(200).json({
        success: true,
        message: "Temperature alert acknowledged successfully",
        data: alert,
      });
    } catch (error) {
      next(error);
    }
  };

  // =========================================
  // RESOLVE TEMPERATURE ALERT
  // =========================================
  resolveTemperatureAlert: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validatedData =
        resolveTemperatureAlertSchema.parse(req.body);

      const alert =
        await TemperatureAlertService.resolveTemperatureAlert(
          req.params.id as string,
          validatedData
        );

      res.status(200).json({
        success: true,
        message: "Temperature alert resolved successfully",
        data: alert,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new TemperatureAlertController();
