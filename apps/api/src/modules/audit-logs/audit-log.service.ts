
import mongoose, { ClientSession } from "mongoose";

import AuditLog from "./audit-log.model";
import { AuditAction } from "./audit-log.interface";

interface ICreateAuditLogPayload {
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  actor?: string;
  description: string;
  metadata?: Record<string, unknown>;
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

  // Get all audit logs
  async getAllAuditLogs() {
    return AuditLog.find().sort({ createdAt: -1 });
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
