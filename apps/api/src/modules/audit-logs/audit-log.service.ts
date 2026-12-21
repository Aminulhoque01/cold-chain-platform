import mongoose, { ClientSession } from "mongoose";

import AuditLog from "./audit-log.model";
import { AuditAction, IAuditLog } from "./audit-log.interface";

interface ICreateAuditLogPayload {
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  actor?: string;
  description: string;
  metadata?: Record<string, unknown>;
}

export interface IAuditLogQuery {
  page?: number;
  limit?: number;
  action?: AuditAction;
  resourceType?: string;
  actor?: string;
  startDate?: string;
  endDate?: string;
}

class AuditLogService {
  // Create audit log
  async createAuditLog(
    payload: ICreateAuditLogPayload,
    session?: ClientSession
  ) {
    if (!mongoose.Types.ObjectId.isValid(payload.resourceId)) {
      throw new Error("Invalid audit resource ID");
    }

    const auditLogData = {
      action: payload.action,
      resourceType: payload.resourceType,
      resourceId: payload.resourceId,
      actor: payload.actor || "SYSTEM",
      description: payload.description,
      metadata: payload.metadata || {},
    };

    const [auditLog] = await AuditLog.create(
      [auditLogData],
      session ? { session } : {}
    );

    return auditLog;
  }

  // Get all audit logs with pagination and filters
  async getAllAuditLogs(query: IAuditLogQuery = {}) {
    const page = Math.max(1, Number(query.page) || 1);

    const limit = Math.min(
      100,
      Math.max(1, Number(query.limit) || 10)
    );

    const skip = (page - 1) * limit;

    const filter:Record<string, any>= {};

    if (query.action) {
      filter.action = query.action;
    }

    if (query.resourceType) {
      filter.resourceType = query.resourceType;
    }

    if (query.actor) {
      filter.actor = {
        $regex: query.actor,
        $options: "i",
      };
    }

    // Date range filter
    if (query.startDate || query.endDate) {
      const createdAt: {
        $gte?: Date;
        $lte?: Date;
      } = {};

      if (query.startDate) {
        createdAt.$gte = new Date(query.startDate);
      }

      if (query.endDate) {
        createdAt.$lte = new Date(query.endDate);
      }

      filter.createdAt = createdAt;
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      AuditLog.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      logs,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  // Get audit logs by resource
  async getAuditLogsByResource(
    resourceType: string,
    resourceId: string
  ) {
    if (!mongoose.Types.ObjectId.isValid(resourceId)) {
      throw new Error("Invalid resource ID");
    }

    return AuditLog.find({
      resourceType,
      resourceId,
    }).sort({ createdAt: -1 });
  }

  // Get audit logs by action
  async getAuditLogsByAction(action: AuditAction) {
    return AuditLog.find({ action }).sort({ createdAt: -1 });
  }
}

export default new AuditLogService();
