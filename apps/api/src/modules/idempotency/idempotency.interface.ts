
import { Document, Types } from "mongoose";

export enum IdempotencyStatus {
  PROCESSING = "PROCESSING",
  COMPLETED = "COMPLETED",
}

export interface IIdempotency extends Document {
  key: string;

  scope: string;

  resourceId: Types.ObjectId;

  requestHash: string;

  status: IdempotencyStatus;

  responseStatus?: number;

  responseBody?: Record<string, unknown>;

  expiresAt: Date;
}
