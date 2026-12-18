
import { Router } from "express";

import AuditLogController from "./audit-log.controller";

const router = Router();

// Get all audit logs
router.get("/", AuditLogController.getAllAuditLogs);

// Get audit logs by action
router.get(
  "/action/:action",
  AuditLogController.getAuditLogsByAction
);

// Get audit logs by resource
router.get(
  "/resource/:resourceType/:resourceId",
  AuditLogController.getAuditLogsByResource
);

export default router;
