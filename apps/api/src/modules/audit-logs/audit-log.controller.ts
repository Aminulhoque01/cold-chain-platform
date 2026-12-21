import { Request, Response, NextFunction } from "express";

import AuditLogService, { IAuditLogQuery } from "./audit-log.service";

import { AuditAction } from "./audit-log.interface";
import AppError from "../../utils/AppError";

class AuditLogController {
  // Get all audit logs with pagination and filters
  getAllAuditLogs = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { page, limit, action, resourceType, actor, startDate, endDate } =
        req.query;

      // Validate action
      if (action && typeof action === "string") {
        if (!Object.values(AuditAction).includes(action as AuditAction)) {
          throw new AppError("Invalid audit action", 400);
        }
      }

      // Validate query string values
      const queryStringFields = [resourceType, actor, startDate, endDate];

      if (
        queryStringFields.some(
          (value) => value !== undefined && typeof value !== "string",
        )
      ) {
        throw new AppError("Invalid query parameter", 400);
      }

      // Validate pagination
      const parsedPage = page ? Number(page) : 1;
      const parsedLimit = limit ? Number(limit) : 10;

      if (!Number.isInteger(parsedPage) || parsedPage < 1) {
        throw new AppError("Page must be a positive integer", 400);
      }

      if (!Number.isInteger(parsedLimit) || parsedLimit < 1) {
        throw new AppError("Limit must be a positive integer", 400);
      }

      // Validate dates
      const parsedStartDate = startDate
        ? new Date(startDate as string)
        : undefined;

      const parsedEndDate = endDate ? new Date(endDate as string) : undefined;

      if (parsedStartDate && Number.isNaN(parsedStartDate.getTime())) {
        throw new AppError("Invalid start date", 400);
      }

      if (parsedEndDate && Number.isNaN(parsedEndDate.getTime())) {
        throw new AppError("Invalid end date", 400);
      }

      if (parsedStartDate && parsedEndDate && parsedStartDate > parsedEndDate) {
        throw new AppError("Start date cannot be greater than end date", 400);
      }

      const query: IAuditLogQuery = {
        page: parsedPage,
        limit: parsedLimit,
        action: action as AuditAction | undefined,
        resourceType: resourceType as string | undefined,
        actor: actor as string | undefined,
        startDate: startDate as string | undefined,
        endDate: endDate as string | undefined,
      };

      const result = await AuditLogService.getAllAuditLogs(query);

      res.status(200).json({
        success: true,
        message: "Audit logs retrieved successfully",
        data: result.logs,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get audit logs by resource
  // Get audit logs by resource
  getAuditLogsByResource = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { resourceType, resourceId } = req.params;

      if (typeof resourceType !== "string" || typeof resourceId !== "string") {
        throw new AppError("Invalid resource parameters", 400);
      }

      const auditLogs = await AuditLogService.getAuditLogsByResource(
        resourceType,
        resourceId,
      );

      res.status(200).json({
        success: true,
        message: "Resource audit logs retrieved successfully",
        data: auditLogs,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get audit logs by action
  getAuditLogsByAction = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const action = req.params.action as AuditAction;

      if (!Object.values(AuditAction).includes(action)) {
        throw new AppError("Invalid audit action", 400);
      }

      const auditLogs = await AuditLogService.getAuditLogsByAction(action);

      res.status(200).json({
        success: true,
        message: "Action audit logs retrieved successfully",
        data: auditLogs,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new AuditLogController();
