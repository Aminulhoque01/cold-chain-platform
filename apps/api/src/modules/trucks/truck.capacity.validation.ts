
import { z } from "zod";

export const capacitySchema = z
  .object({
    quantity: z
      .number()
      .int("Quantity must be an integer")
      .positive("Quantity must be greater than zero"),
  })
  .strict();
