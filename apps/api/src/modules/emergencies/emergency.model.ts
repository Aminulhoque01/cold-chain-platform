


import mongoose, { Schema, Model } from "mongoose";

import {
  IEmergency,
  EmergencyReason,
  EmergencySeverity,
  EmergencyStatus,
} from "./emergency.interface";

// Affected truck subdocument schema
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
        validator: (value: number) =>
          Number.isSafeInteger(value),
        message: "Pallet count must be a positive integer",
      },
    },
  },
  {
    _id: false,
  }
);

const emergencySchema = new Schema<IEmergency>(
  {
    shipmentId: {
      type: Schema.Types.ObjectId,
      ref: "Shipment",
      required: true,
      index: true,
    },

    affectedTrucks: {
      type: [affectedTruckSchema],
      default: [],
    },

    reason: {
      type: String,
      enum: Object.values(EmergencyReason),
      required: true,
    },

    severity: {
      type: String,
      enum: Object.values(EmergencySeverity),
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: Object.values(EmergencyStatus),
      default: EmergencyStatus.REPORTED,
      index: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },

    reportedBy: {
      type: String,
      required: true,
      trim: true,
      default: "SYSTEM",
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },

    // Physical transfer confirmation
    physicalTransferConfirmedAt: {
      type: Date,
      default: null,
    },

    physicalTransferConfirmedBy: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 100,
      default: null,
    },

    physicalTransferReference: {
      type: String,
      trim: true,
      maxlength: 150,
      default: null,
    },

    physicalTransferNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Query optimization indexes
emergencySchema.index({
  status: 1,
  severity: 1,
  createdAt: -1,
});

emergencySchema.index({
  shipmentId: 1,
  createdAt: -1,
});

const Emergency: Model<IEmergency> =
  mongoose.models.Emergency ||
  mongoose.model<IEmergency>("Emergency", emergencySchema);

export default Emergency;
