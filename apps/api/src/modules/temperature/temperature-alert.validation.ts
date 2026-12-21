import { z } from "zod";

import {
  TemperatureAlertStatus,
} from "./temperature-alert.interface";

import {
  TemperatureCondition,
} from "./temperature.interface";

// MongoDB ObjectId validation
const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, {
    message: "Invalid MongoDB ObjectId",
  });

// Alert status validation
const alertStatusSchema = z.enum([
  TemperatureAlertStatus.OPEN,
  TemperatureAlertStatus.ACKNOWLEDGED,
  TemperatureAlertStatus.RESOLVED,
]);

// Acknowledge temperature alert
export const acknowledgeTemperatureAlertSchema = z
  .object({
    acknowledgedBy: z
      .string()
      .trim()
      .min(2, "Dispatcher name must contain at least 2 characters")
      .max(100, "Dispatcher name cannot exceed 100 characters"),
  })
  .strict();

// Resolve temperature alert
export const resolveTemperatureAlertSchema = z
  .object({
    resolvedBy: z
      .string()
      .trim()
      .min(2, "Resolver name must contain at least 2 characters")
      .max(100, "Resolver name cannot exceed 100 characters"),

    resolutionNotes: z
      .string()
      .trim()
      .min(5, "Resolution notes must contain at least 5 characters")
      .max(2000, "Resolution notes cannot exceed 2000 characters"),
  })
  .strict();

// Get temperature alerts query validation
export const getTemperatureAlertsQuerySchema = z
  .object({
    page: z.coerce
      .number()
      .int()
      .min(1)
      .default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(10),

    truckId: objectIdSchema.optional(),

    shipmentId: objectIdSchema.optional(),

    condition: z
      .enum([
        TemperatureCondition.BELOW_RANGE,
        TemperatureCondition.ABOVE_RANGE,
      ])
      .optional(),

    status: alertStatusSchema.optional(),

    startDate: z
      .string()
      .datetime()
      .optional(),

    endDate: z
      .string()
      .datetime()
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.startDate &&
      data.endDate &&
      new Date(data.startDate).getTime() >
        new Date(data.endDate).getTime()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Start date cannot be after end date",
        path: ["startDate"],
      });
    }
  });

// Inferred request types
export type AcknowledgeTemperatureAlertInput = z.infer<
  typeof acknowledgeTemperatureAlertSchema
>;

export type ResolveTemperatureAlertInput = z.infer<
  typeof resolveTemperatureAlertSchema
>;

export type GetTemperatureAlertsQuery = z.infer<
  typeof getTemperatureAlertsQuerySchema
>;