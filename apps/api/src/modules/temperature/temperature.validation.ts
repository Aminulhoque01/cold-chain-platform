import { z } from "zod";

import { TemperatureReadingSource } from "./temperature.interface";

// MongoDB ObjectId validation
const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, {
    message: "Invalid MongoDB ObjectId",
  });

// Temperature reading source
const temperatureSourceSchema = z.enum([
  TemperatureReadingSource.SIMULATED,
  TemperatureReadingSource.SENSOR,
  TemperatureReadingSource.MANUAL,
]);

// Create temperature reading validation
export const createTemperatureReadingSchema = z
  .object({
    truckId: objectIdSchema,

    shipmentId: objectIdSchema,

    temperatureCelsius: z
      .number()
      .finite({
        message: "Temperature must be a valid number",
      }),

    source: temperatureSourceSchema.default(
      TemperatureReadingSource.SIMULATED
    ),

    sensorId: z
      .string()
      .trim()
      .min(2, "Sensor ID must contain at least 2 characters")
      .max(100, "Sensor ID cannot exceed 100 characters")
      .optional(),

    recordedAt: z
      .string()
      .datetime({
        message: "Recorded date must be a valid ISO datetime",
      })
      .optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    // Physical sensor readings must include sensor ID
    if (
      data.source === TemperatureReadingSource.SENSOR &&
      !data.sensorId
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Sensor ID is required for sensor readings",
        path: ["sensorId"],
      });
    }
  });

// Get temperature readings query validation
export const getTemperatureReadingsQuerySchema = z.object({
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
      "NORMAL",
      "BELOW_RANGE",
      "ABOVE_RANGE",
    ])
    .optional(),

  source: temperatureSourceSchema.optional(),

  startDate: z
    .string()
    .datetime()
    .optional(),

  endDate: z
    .string()
    .datetime()
    .optional(),
}).superRefine((data, ctx) => {
  if (
    data.startDate &&
    data.endDate &&
    new Date(data.startDate) > new Date(data.endDate)
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Start date cannot be after end date",
      path: ["startDate"],
    });
  }
});

// Inferred types
export type CreateTemperatureReadingInput = z.infer<
  typeof createTemperatureReadingSchema
>;

export type GetTemperatureReadingsQuery = z.infer<
  typeof getTemperatureReadingsQuerySchema
>;