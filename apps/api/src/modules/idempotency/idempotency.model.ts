
import mongoose, { Schema, Model } from "mongoose";

import {
  IIdempotency,
  IdempotencyStatus,
} from "./idempotency.interface";

const idempotencySchema = new Schema<IIdempotency>(
  {
    key: {
      type: String,
      required: true,
      trim: true,
      maxlength: 128,
    },

    scope: {
      type: String,
      required: true,
      trim: true,
    },

    resourceId: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    requestHash: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: Object.values(IdempotencyStatus),
      required: true,
      default: IdempotencyStatus.PROCESSING,
    },

    responseStatus: {
      type: Number,
    },

    responseBody: {
      type: Schema.Types.Mixed,
    },

    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Prevent duplicate keys within the same operation scope
idempotencySchema.index(
  { scope: 1, key: 1 },
  { unique: true }
);

// Automatically remove expired records
idempotencySchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const Idempotency: Model<IIdempotency> =
  mongoose.models.Idempotency ||
  mongoose.model<IIdempotency>(
    "Idempotency",
    idempotencySchema
  );

export default Idempotency;
 