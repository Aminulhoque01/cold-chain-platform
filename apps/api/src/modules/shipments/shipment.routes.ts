
import {
  Router,
  Request,
  Response,
  NextFunction,
} from "express";

import { z } from "zod";

import ShipmentController from "./shipment.controller";
import ShipmentAllocationController from "./shipment.allocation.controller";

import IdempotencyController from "../idempotency/idempotency.controller";

import { createShipmentSchema } from "./shipment.validation";

import {
  cancelShipmentSchema,
  deliverShipmentSchema,
} from "./shipment.lifecycle.validation";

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
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });

      return;
    }

    req.body = result.data;
    next();
  };
};

// Create shipment
router.post(
  "/",
  validateBody(createShipmentSchema),
  ShipmentController.createShipment
);

// Get all shipments
router.get(
  "/",
  ShipmentController.getAllShipments
);

// Get compatible trucks
router.get(
  "/:id/compatible-trucks",
  ShipmentAllocationController.findCompatibleTrucks
);

// Allocate shipment with Idempotency-Key validation
router.post(
  "/:id/allocate",
  IdempotencyController.validateIdempotencyKey,
  ShipmentAllocationController.allocateShipment
);

// Cancel shipment and release its owned reservations
router.patch(
  "/:id/cancel",
  validateBody(cancelShipmentSchema),
  ShipmentController.cancelShipment
);

// Deliver shipment and release its owned reservations
router.patch(
  "/:id/deliver",
  validateBody(deliverShipmentSchema),
  ShipmentController.deliverShipment
);

// Get single shipment
router.get(
  "/:id",
  ShipmentController.getShipmentById
);

export default router;
