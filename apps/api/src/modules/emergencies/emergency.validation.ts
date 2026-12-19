
import { z } from "zod";

import {
  EmergencyReason,
  EmergencySeverity,
  EmergencyStatus,
} from "./emergency.interface";

// Create emergency validation
export const createEmergencySchema = z
  .object({
    shipmentId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid shipment ID"),

    affectedTrucks: z
      .array(
        z
          .object({
            truckId: z
              .string()
              .regex(/^[0-9a-fA-F]{24}$/, "Invalid truck ID"),

            palletCount: z
              .number()
              .int("Pallet count must be an integer")
              .positive("Pallet count must be greater than zero")
              .safe(),
          })
          .strict()
      )
      .min(1, "At least one affected truck is required")
      .refine(
        (trucks) =>
          new Set(trucks.map((truck) => truck.truckId)).size ===
          trucks.length,
        "Duplicate truck IDs are not allowed"
      ),

    reason: z.nativeEnum(EmergencyReason),

    severity: z.nativeEnum(EmergencySeverity),

    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(2000, "Description cannot exceed 2000 characters"),

    reportedBy: z
      .string()
      .trim()
      .min(2, "Reporter name must be at least 2 characters")
      .max(100)
      .optional()
      .default("SYSTEM"),
  })
  .strict();

// Update emergency validation
export const updateEmergencySchema = z
  .object({
    severity: z.nativeEnum(EmergencySeverity).optional(),

    status: z.nativeEnum(EmergencyStatus).optional(),

    description: z
      .string()
      .trim()
      .min(10)
      .max(2000)
      .optional(),

    resolutionNotes: z
      .string()
      .trim()
      .min(5)
      .max(2000)
      .optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for update",
  });

// Physical transfer confirmation validation
export const confirmPhysicalTransferSchema = z
  .object({
    confirmedBy: z
      .string()
      .trim()
      .min(2, "Confirmed by must be at least 2 characters")
      .max(100, "Confirmed by cannot exceed 100 characters"),

    transferReference: z
      .string()
      .trim()
      .min(3, "Transfer reference must be at least 3 characters")
      .max(150, "Transfer reference cannot exceed 150 characters"),

    notes: z
      .string()
      .trim()
      .min(5, "Transfer notes must be at least 5 characters")
      .max(2000, "Transfer notes cannot exceed 2000 characters"),
  })
  .strict();

// Export inferred types
export type CreateEmergencyInput = z.infer<
  typeof createEmergencySchema
>;

export type UpdateEmergencyInput = z.infer<
  typeof updateEmergencySchema
>;

export type ConfirmPhysicalTransferInput = z.infer<
  typeof confirmPhysicalTransferSchema
>;
