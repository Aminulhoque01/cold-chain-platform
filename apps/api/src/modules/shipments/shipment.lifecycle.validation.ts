
import { z } from "zod";

// Cancel shipment validation
export const cancelShipmentSchema = z
  .object({
    cancelledBy: z
      .string()
      .trim()
      .min(2, "Cancelled by must be at least 2 characters")
      .max(100, "Cancelled by is too long"),

    reason: z
      .string()
      .trim()
      .min(5, "Cancellation reason must be at least 5 characters")
      .max(500, "Cancellation reason is too long"),
  })
  .strict();

// Deliver shipment validation
export const deliverShipmentSchema = z
  .object({
    deliveredBy: z
      .string()
      .trim()
      .min(2, "Delivered by must be at least 2 characters")
      .max(100, "Delivered by is too long"),

    deliveryReference: z
      .string()
      .trim()
      .min(3, "Delivery reference must be at least 3 characters")
      .max(150, "Delivery reference is too long"),

    notes: z
      .string()
      .trim()
      .max(1000, "Delivery notes are too long")
      .optional(),
  })
  .strict();

// Inferred types
export type CancelShipmentInput = z.infer<
  typeof cancelShipmentSchema
>;

export type DeliverShipmentInput = z.infer<
  typeof deliverShipmentSchema
>;
