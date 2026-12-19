
import { z } from "zod";
import { TruckStatus } from "./truck.interface";

// Reusable temperature validation
const temperatureRangeSchema = z
  .object({
    minCelsius: z.number(),
    maxCelsius: z.number(),
  })
  .strict()
  .refine(
    (data) => data.minCelsius <= data.maxCelsius,
    {
      message: "Minimum temperature cannot exceed maximum temperature",
      path: ["maxCelsius"],
    }
  );

// Truck location validation
const currentLocationSchema = z
  .object({
    hubId: z.string().trim().min(1, "Hub ID is required"),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
  })
  .strict()
  .refine(
    (data) =>
      (data.latitude === undefined && data.longitude === undefined) ||
      (data.latitude !== undefined && data.longitude !== undefined),
    {
      message: "Latitude and longitude must be provided together",
    }
  );

// Create truck validation
export const createTruckSchema = z
  .object({
    truckNumber: z
      .string()
      .trim()
      .min(2, "Truck number must be at least 2 characters")
      .max(30, "Truck number is too long"),

    totalCapacity: z.number().int().min(1),

    // New trucks must start with their full capacity available.
    availableCapacity: z.number().int().min(0),

    // New trucks cannot start with existing reservations.
    reservedCapacity: z.number().int().min(0).default(0),

    temperatureRange: temperatureRangeSchema,

    currentTemperature: z.number(),

    status: z
      .nativeEnum(TruckStatus)
      .default(TruckStatus.AVAILABLE),

    currentLocation: currentLocationSchema,

    routeHubIds: z
      .array(z.string().trim().min(1))
      .default([]),

    isActive: z.boolean().default(true),
  })
  .strict()
  .refine(
    (data) =>
      data.availableCapacity === data.totalCapacity &&
      data.reservedCapacity === 0,
    {
      message:
        "A new truck must start with full available capacity and zero reserved capacity",
      path: ["availableCapacity"],
    }
  );

// Update truck validation
// Capacity fields are intentionally excluded.
// Capacity must be managed through the reservation service.
export const updateTruckSchema = z
  .object({
    truckNumber: z.string().trim().min(2).max(30),

    temperatureRange: temperatureRangeSchema,

    currentTemperature: z.number(),

    status: z.nativeEnum(TruckStatus),

    currentLocation: currentLocationSchema,

    routeHubIds: z.array(z.string().trim().min(1)),

    isActive: z.boolean(),
  })
  .strict()
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one truck field must be provided",
    }
  );

// Export inferred TypeScript types
export type CreateTruckInput = z.infer<
  typeof createTruckSchema
>;

export type UpdateTruckInput = z.infer<
  typeof updateTruckSchema
>;
