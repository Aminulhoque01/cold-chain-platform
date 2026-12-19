
import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";

import EmergencyController from "./emergency.controller";

import {
  createEmergencySchema,
  updateEmergencySchema,
} from "./emergency.validation";
import emergencyTriageController from "./emergency.triage.controller";

const router = Router();

// Reusable Zod validation middleware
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

// Create emergency
router.post(
  "/",
  validateBody(createEmergencySchema),
  EmergencyController.createEmergency
);

// Get all emergencies
router.get(
  "/",
  EmergencyController.getAllEmergencies
);

router.get(
  "/triage",
  emergencyTriageController.getTriageQueue
);


// Get emergency by ID
router.get(
  "/:id",
  EmergencyController.getEmergencyById
);

// Update emergency
router.patch(
  "/:id",
  validateBody(updateEmergencySchema),
  EmergencyController.updateEmergency
);


// Get prioritized emergency queue

export default router;
