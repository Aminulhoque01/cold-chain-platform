
import mongoose, { Schema, Model } from "mongoose";

import {
  IRescuePlan,
  RescuePlanStatus,
} from "./rescue.interface";

const affectedTruckSchema = new Schema(
  {
    truckId: {
      type: Schema.Types.ObjectId,
      ref: "Truck",
      required: true,
    },
    truckNumber: {
      type: String,
      required: true,
      trim: true,
    },
    palletCount: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Pallet count must be a positive integer",
      },
    },
  },
  { _id: false }
);

const compatibilitySchema = new Schema(
  {
    temperatureCompatible: {
      type: Boolean,
      required: true,
    },
    routeCompatible: {
      type: Boolean,
      required: true,
    },
    capacityAvailable: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const assignmentSchema = new Schema(
  {
    truckId: {
      type: Schema.Types.ObjectId,
      ref: "Truck",
      required: true,
    },
    truckNumber: {
      type: String,
      required: true,
      trim: true,
    },
    palletCount: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Pallet count must be a positive integer",
      },
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    compatibility: {
      type: compatibilitySchema,
      required: true,
    },
    reasons: {
      type: [String],
      default: [],
    },
  },
  { _id: false }
);

const rescuePlanSchema = new Schema<IRescuePlan>(
  {
    emergencyId: {
      type: Schema.Types.ObjectId,
      ref: "Emergency",
      required: true,
      index: true,
    },

    shipmentId: {
      type: Schema.Types.ObjectId,
      ref: "Shipment",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: Object.values(RescuePlanStatus),
      default: RescuePlanStatus.PROPOSED,
      required: true,
      index: true,
    },

    affectedTrucks: {
      type: [affectedTruckSchema],
      required: true,
    },

    requiredPallets: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isSafeInteger,
        message: "Required pallets must be a positive integer",
      },
    },

    allocatedPallets: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Allocated pallets must be a non-negative integer",
      },
    },

    unallocatedPallets: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Unallocated pallets must be a non-negative integer",
      },
    },

    assignments: {
      type: [assignmentSchema],
      default: [],
    },

    plannerVersion: {
      type: String,
      required: true,
      default: "1.0.0",
    },

    generatedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    approvedBy: {
      type: String,
      trim: true,
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    rejectedBy: {
      type: String,
      trim: true,
      default: null,
    },

    rejectedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },

    executedAt: {
      type: Date,
      default: null,
    },

    executionNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },
  },
  {
  timestamps: true,
  }
);

// Useful query indexes
rescuePlanSchema.index({
  emergencyId: 1,
  createdAt: -1,
});

rescuePlanSchema.index({
  shipmentId: 1,
  status: 1,
  createdAt: -1,
});

rescuePlanSchema.index({
  status: 1,
  createdAt: -1,
});

const RescuePlan: Model<IRescuePlan> =
  mongoose.models.RescuePlan ||
  mongoose.model<IRescuePlan>("RescuePlan", rescuePlanSchema);

export default RescuePlan;