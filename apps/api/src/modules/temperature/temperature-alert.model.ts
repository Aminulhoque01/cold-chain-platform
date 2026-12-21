import { Schema, model } from "mongoose";

import {
  ITemperatureAlert,
  TemperatureAlertStatus,
} from "./temperature-alert.interface";

import { TemperatureCondition } from "./temperature.interface";

const temperatureAlertSchema = new Schema<ITemperatureAlert>(
  {
    readingId: {
      type: Schema.Types.ObjectId,
      ref: "TemperatureReading",
      required: [true, "Temperature reading ID is required"],
      unique: true,
    },

    truckId: {
      type: Schema.Types.ObjectId,
      ref: "Truck",
      required: [true, "Truck ID is required"],
      index: true,
    },

    shipmentId: {
      type: Schema.Types.ObjectId,
      ref: "Shipment",
      required: [true, "Shipment ID is required"],
      index: true,
    },

    condition: {
      type: String,
      enum: [
        TemperatureCondition.BELOW_RANGE,
        TemperatureCondition.ABOVE_RANGE,
      ],
      required: [true, "Temperature deviation condition is required"],
    },

    temperatureCelsius: {
      type: Number,
      required: [true, "Actual temperature is required"],
    },

    minAllowedCelsius: {
      type: Number,
      required: [true, "Minimum allowed temperature is required"],
    },

    maxAllowedCelsius: {
      type: Number,
      required: [true, "Maximum allowed temperature is required"],
    },

    deviationCelsius: {
      type: Number,
      required: [true, "Temperature deviation is required"],
      min: [0.000001, "Deviation must be greater than zero"],
    },

    message: {
      type: String,
      required: [true, "Alert message is required"],
      trim: true,
      maxlength: [500, "Alert message cannot exceed 500 characters"],
    },

    status: {
      type: String,
      enum: Object.values(TemperatureAlertStatus),
      default: TemperatureAlertStatus.OPEN,
      required: true,
      index: true,
    },

    triggeredAt: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },

    acknowledgedBy: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    acknowledgedAt: {
      type: Date,
    },

    resolvedBy: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    resolvedAt: {
      type: Date,
    },

    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Validate temperature range and deviation consistency
temperatureAlertSchema.pre("validate", function () {
  if (
    this.minAllowedCelsius > this.maxAllowedCelsius
  ) {
    this.invalidate(
      "maxAllowedCelsius",
      "Maximum temperature cannot be lower than minimum temperature"
    );

    return;
  }

  if (this.condition === TemperatureCondition.BELOW_RANGE) {
    if (this.temperatureCelsius >= this.minAllowedCelsius) {
      this.invalidate(
        "temperatureCelsius",
        "Temperature must be below the allowed minimum"
      );

      return;
    }

    const expectedDeviation =
      this.minAllowedCelsius - this.temperatureCelsius;

    if (
      Math.abs(this.deviationCelsius - expectedDeviation) > 0.000001
    ) {
      this.invalidate(
        "deviationCelsius",
        "Deviation does not match the actual temperature difference"
      );
    }
  }

  if (this.condition === TemperatureCondition.ABOVE_RANGE) {
    if (this.temperatureCelsius <= this.maxAllowedCelsius) {
      this.invalidate(
        "temperatureCelsius",
        "Temperature must be above the allowed maximum"
      );

      return;
    }

    const expectedDeviation =
      this.temperatureCelsius - this.maxAllowedCelsius;

    if (
      Math.abs(this.deviationCelsius - expectedDeviation) > 0.000001
    ) {
      this.invalidate(
        "deviationCelsius",
        "Deviation does not match the actual temperature difference"
      );
    }
  }
});

// Query optimization indexes
temperatureAlertSchema.index({
  status: 1,
  triggeredAt: -1,
});

temperatureAlertSchema.index({
  truckId: 1,
  triggeredAt: -1,
});

temperatureAlertSchema.index({
  shipmentId: 1,
  triggeredAt: -1,
});

const TemperatureAlert = model<ITemperatureAlert>(
  "TemperatureAlert",
  temperatureAlertSchema
);

export default TemperatureAlert;