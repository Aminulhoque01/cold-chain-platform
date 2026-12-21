
import { Router } from "express";

import DashboardController from "./dashboard.controller";

const router = Router();

// GET /api/dashboard/summary
router.get(
  "/summary",
  DashboardController.getDashboardSummary
);

export default router;
