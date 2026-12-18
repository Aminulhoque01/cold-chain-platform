
import { Request, Response, NextFunction } from "express";

import AuditLogService from "./audit-log.service";
import { AuditAction } from "./audit-log.interface";
import AppError from "../../utils/AppError";

class AuditLogController {
  // Get all audit logs
  getAllAuditLogs = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const auditLogs =
        await AuditLogService.getAllAuditLogs();

      res.status(200).json({
        success: true,
        message: "Audit logs retrieved successfully",
        data: auditLogs,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get audit logs by resource
  getAuditLogsByResource = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { resourceType, resourceId } = req.params;

      const auditLogs =
        await AuditLogService.getAuditLogsByResource(
          resourceType as string,
          resourceId as string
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
    next: NextFunction
  ): Promise<void> => {
    try {
      const action = req.params.action as AuditAction;

      if (!Object.values(AuditAction).includes(action)) {
        throw new AppError("Invalid audit action", 400);
      }

      const auditLogs =
        await AuditLogService.getAuditLogsByAction(action);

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
