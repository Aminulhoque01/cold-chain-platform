
import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import TemperatureService from "./temperature.service";

import {
  createTemperatureReadingSchema,
  getTemperatureReadingsQuerySchema,
} from "./temperature.validation";

class TemperatureController {
  // =========================================
  // CREATE TEMPERATURE READING
  // =========================================
  createTemperatureReading: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validatedData =
        createTemperatureReadingSchema.parse(req.body);

      const result =
        await TemperatureService.createTemperatureReading(
          validatedData
        );

      res.status(201).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  // =========================================
  // GET ALL TEMPERATURE READINGS
  // =========================================
  getTemperatureReadings: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const validatedQuery =
        getTemperatureReadingsQuerySchema.parse(req.query);

      const result =
        await TemperatureService.getTemperatureReadings(
          validatedQuery
        );

      res.status(200).json({
        success: true,
        message: "Temperature readings retrieved successfully",
        data: result.readings,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new TemperatureController();
