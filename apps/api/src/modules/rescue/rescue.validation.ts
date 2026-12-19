
import { z } from "zod";

// Generate Rescue Plan
export const createRescuePlanSchema = z
  .object({
    emergencyId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid emergency ID"),
  })
  .strict();

// Approve Rescue Plan
export const approveRescuePlanSchema = z
  .object({
    approvedBy: z
      .string()
      .trim()
      .min(2, "Approver name must be at least 2 characters")
      .max(100, "Approver name is too long"),
  })
  .strict();

// Reject Rescue Plan
export const rejectRescuePlanSchema = z
  .object({
    rejectedBy: z
      .string()
      .trim()
      .min(2, "Rejector name must be at least 2 characters")
      .max(100, "Rejector name is too long"),

    rejectionReason: z
      .string()
      .trim()
      .min(5, "Rejection reason must be at least 5 characters")
      .max(2000, "Rejection reason is too long"),
  })
  .strict();

// Types
export type CreateRescuePlanInput = z.infer<
  typeof createRescuePlanSchema
>;

export type ApproveRescuePlanInput = z.infer<
  typeof approveRescuePlanSchema
>;

export type RejectRescuePlanInput = z.infer<
  typeof rejectRescuePlanSchema
>;
export const executeRescuePlanSchema = z
  .object({
    executedBy: z
      .string()
      .trim()
      .min(2, "Executor name must be at least 2 characters")
      .max(100, "Executor name cannot exceed 100 characters"),
  })
  .strict();

export type ExecuteRescuePlanInput = z.infer<
  typeof executeRescuePlanSchema
>;