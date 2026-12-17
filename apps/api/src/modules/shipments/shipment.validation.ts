
import { z } from "zod";

export const createShipmentSchema = z.object({
  shipmentNumber: z
    .string()
    .trim()
    .min(1, "Shipment number is required"),

  customerName: z
    .string()
    .trim()
    .min(1, "Customer name is required"),

  cargoType: z
    .string()
    .trim()
    .min(1, "Cargo type is required"),

  palletCount: z
    .number()
    .int()
    .min(1, "Pallet count must be at least 1"),

  requiredTemperatureRange: z
    .object({
      minCelsius: z.number(),
      maxCelsius: z.number(),
    })
    .refine(
      (range) => range.minCelsius <= range.maxCelsius,
      {
        message: "Minimum temperature cannot exceed maximum temperature",
      }
    ),

  originHubId: z.string().trim().min(1, "Origin hub is required"),

  destinationHubId: z
    .string()
    .trim()
    .min(1, "Destination hub is required"),

  priority: z
    .enum(["LOW", "NORMAL", "HIGH", "CRITICAL"])
    .optional(),
});
