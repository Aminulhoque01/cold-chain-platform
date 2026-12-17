
import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";

import ShipmentController from "./shipment.controller";
import { createShipmentSchema } from "./shipment.validation";

const router = Router();

// Request body validation middleware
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

// POST /api/shipments
router.post(
  "/",
  validateBody(createShipmentSchema),
  ShipmentController.createShipment
);

// GET /api/shipments
router.get("/", ShipmentController.getAllShipments);

// GET /api/shipments/:id
router.get("/:id", ShipmentController.getShipmentById);

export default router;
