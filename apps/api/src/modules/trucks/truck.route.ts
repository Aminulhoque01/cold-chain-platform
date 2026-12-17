
import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";

import TruckController from "./truck.controller";
import {
  createTruckSchema,
  updateTruckSchema,
} from "./truck.validation";

import TruckCapacityController from "./truck.capacity.controller";
import { capacitySchema } from "./truck.capacity.validation";

const router = Router();

// Generic request body validation middleware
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

// POST /api/trucks
router.post(
  "/",
  validateBody(createTruckSchema),
  TruckController.createTruck
);

// GET /api/trucks
router.get("/", TruckController.getAllTrucks);

// GET /api/trucks/:id
router.get("/:id", TruckController.getTruckById);

// PATCH /api/trucks/:id
router.patch(
  "/:id",
  validateBody(updateTruckSchema),
  TruckController.updateTruck
);

// DELETE /api/trucks/:id
router.delete("/:id", TruckController.deleteTruck);


// POST /api/trucks/:id/reserve
router.post(
  "/:id/reserve",
  validateBody(capacitySchema),
  TruckCapacityController.reserveCapacity
);

// POST /api/trucks/:id/release
router.post(
  "/:id/release",
  validateBody(capacitySchema),
  TruckCapacityController.releaseCapacity
);

export default router;
