
import { Request, Response, NextFunction } from "express";

import ShipmentService from "./shipment.service";
import type { IGetShipmentsQuery } from "./shipment.service";

import ShipmentLifecycleService from "./shipment.lifecycle.service";
import AppError from "../../utils/AppError";

// =========================================
// VALID VALUES
// =========================================

const allowedStatuses = [
  "PENDING",
  "BOOKED",
  "IN_TRANSIT",
  "DISRUPTED",
  "DELIVERED",
  "CANCELLED",
];

const allowedPriorities = [
  "LOW",
  "NORMAL",
  "HIGH",
  "CRITICAL",
];

// =========================================
// QUERY VALIDATION HELPERS
// =========================================

const getQueryString = (
  value: unknown,
  fieldName: string
): string | undefined => {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== "string") {
    throw new AppError(
      `${fieldName} must be a string`,
      400
    );
  }

  return value.trim();
};

const getPositiveInteger = (
  value: unknown,
  fieldName: string,
  defaultValue: number
): number => {
  if (value === undefined) {
    return defaultValue;
  }

  if (
    typeof value !== "string" ||
    !/^\d+$/.test(value)
  ) {
    throw new AppError(
      `${fieldName} must be a positive integer`,
      400
    );
  }

  const parsedValue = Number(value);

  if (
    !Number.isSafeInteger(parsedValue) ||
    parsedValue < 1
  ) {
    throw new AppError(
      `${fieldName} must be a positive integer`,
      400
    );
  }

  return parsedValue;
};

// =========================================
// SHIPMENT CONTROLLER
// =========================================

class ShipmentController {
  // POST /api/shipments
  createShipment = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const shipment =
        await ShipmentService.createShipment(req.body);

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
  // Supports pagination, search, status and priority filters
  getAllShipments = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const {
        page,
        limit,
        search,
        status,
        priority,
      } = req.query;

      // Pagination validation
      const parsedPage = getPositiveInteger(
        page,
        "Page",
        1
      );

      const parsedLimit = getPositiveInteger(
        limit,
        "Limit",
        10
      );

      if (parsedLimit > 100) {
        throw new AppError(
          "Limit cannot exceed 100",
          400
        );
      }

      // Search validation
      const parsedSearch = getQueryString(
        search,
        "Search"
      );

      // Status validation
      const parsedStatus = getQueryString(
        status,
        "Status"
      );

      if (
        parsedStatus &&
        !allowedStatuses.includes(parsedStatus)
      ) {
        throw new AppError(
          "Invalid shipment status",
          400
        );
      }

      // Priority validation
      const parsedPriority = getQueryString(
        priority,
        "Priority"
      );

      if (
        parsedPriority &&
        !allowedPriorities.includes(parsedPriority)
      ) {
        throw new AppError(
          "Invalid shipment priority",
          400
        );
      }

      // Build query
      const query: IGetShipmentsQuery = {
        page: parsedPage,
        limit: parsedLimit,
        search: parsedSearch,
        status: parsedStatus,
        priority: parsedPriority,
      };

      const result =
        await ShipmentService.getAllShipments(query);

      res.status(200).json({
        success: true,
        message: "Shipments retrieved successfully",
        data: result.shipments,
        pagination: result.pagination,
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
      const shipment =
        await ShipmentService.getShipmentById(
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
