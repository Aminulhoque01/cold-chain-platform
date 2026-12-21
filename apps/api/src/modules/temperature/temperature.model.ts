import { model, Schema } from "mongoose";

import {
  ITemperatureReading,
  TemperatureCondition,
  TemperatureReadingSource,
} from "./temperature.interface";

const temperatureReadingSchema = new Schema<ITemperatureReading>(
  {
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

    temperatureCelsius: {
      type: Number,
      required: [true, "Temperature reading is required"],
      validate: {
        validator: (value: number) => Number.isFinite(value),
        message: "Temperature must be a valid finite number",
      },
    },

    minAllowedCelsius: {
      type: Number,
      required: [true, "Minimum allowed temperature is required"],
      validate: {
        validator: (value: number) => Number.isFinite(value),
        message: "Minimum temperature must be a valid finite number",
      },
    },

    maxAllowedCelsius: {
      type: Number,
      required: [true, "Maximum allowed temperature is required"],
      validate: {
        validator: (value: number) => Number.isFinite(value),
        message: "Maximum temperature must be a valid finite number",
      },
    },

    condition: {
      type: String,
      enum: Object.values(TemperatureCondition),
      required: [true, "Temperature condition is required"],
    },

    source: {
      type: String,
      enum: Object.values(TemperatureReadingSource),
      default: TemperatureReadingSource.SIMULATED,
      required: true,
    },

    sensorId: {
      type: String,
      trim: true,
      maxlength: [100, "Sensor ID cannot exceed 100 characters"],
    },

    recordedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Validate temperature range
temperatureReadingSchema.pre("validate", function () {
  if (
    this.minAllowedCelsius !== undefined &&
    this.maxAllowedCelsius !== undefined &&
    this.minAllowedCelsius > this.maxAllowedCelsius
  ) {
    this.invalidate(
      "maxAllowedCelsius",
      "Maximum temperature cannot be lower than minimum temperature"
    );
  }
});

// Query optimization indexes
temperatureReadingSchema.index({
  truckId: 1,
  recordedAt: -1,
});

temperatureReadingSchema.index({
  shipmentId: 1,
  recordedAt: -1,
});

temperatureReadingSchema.index({
  condition: 1,
  recordedAt: -1,
});

const TemperatureReading = model<ITemperatureReading>(
  "TemperatureReading",
  temperatureReadingSchema
);

export default TemperatureReading;