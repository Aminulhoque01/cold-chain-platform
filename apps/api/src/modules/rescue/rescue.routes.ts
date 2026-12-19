
import {
  Router,
  Request,
  Response,
  NextFunction,
} from "express";

import { z } from "zod";

import RescueController from "./rescue.controller";

import {
  createRescuePlanSchema,
  approveRescuePlanSchema,
  rejectRescuePlanSchema,
  executeRescuePlanSchema,
} from "./rescue.validation";

const router = Router();

// Zod validation middleware
const validateBody = (schema: z.ZodType) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues,
      });
      return;
    }

    req.body = result.data;
    next();
  };
};

// Generate rescue plan
router.post(
  "/generate",
  validateBody(createRescuePlanSchema),
  RescueController.generateRescuePlan
);

// Approve rescue plan
router.patch(
  "/:id/approve",
  validateBody(approveRescuePlanSchema),
  RescueController.approveRescuePlan
);

// Reject rescue plan
router.patch(
  "/:id/reject",
  validateBody(rejectRescuePlanSchema),
  RescueController.rejectRescuePlan
);

// Execute approved rescue plan
router.post(
  "/:id/execute",
  validateBody(executeRescuePlanSchema),
  RescueController.executeRescuePlan
);

// Get all rescue plans
router.get(
  "/",
  RescueController.getAllRescuePlans
);

// Get rescue plans by emergency
router.get(
  "/emergency/:emergencyId",
  RescueController.getRescuePlansByEmergency
);

// Get rescue plan by ID
router.get(
  "/:id",
  RescueController.getRescuePlanById
);

export default router;
