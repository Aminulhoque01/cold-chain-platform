
import mongoose, { Schema, Model } from "mongoose";

import {
  ITruck,
  TruckStatus,
} from "./truck.interface";

const temperatureRangeSchema = new Schema(
  {
    minCelsius: {
      type: Number,
      required: true,
    },
    maxCelsius: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const truckSchema = new Schema<ITruck>(
  {
    truckNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    totalCapacity: {
      type: Number,
      required: true,
      min: 1,
    },

    availableCapacity: {
      type: Number,
      required: true,
      min: 0,
    },

    reservedCapacity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    temperatureRange: {
      type: temperatureRangeSchema,
      required: true,
    },

    currentTemperature: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: Object.values(TruckStatus),
      default: TruckStatus.AVAILABLE,
    },

    currentLocation: {
      hubId: {
        type: String,
        required: true,
      },
      latitude: Number,
      longitude: Number,
    },

    routeHubIds: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: "__v",
  }
);

// Capacity validation
truckSchema.pre("validate", function () {
  if (
    this.availableCapacity + this.reservedCapacity >
    this.totalCapacity
  ) {
    this.invalidate(
      "availableCapacity",
      "Total capacity cannot be exceeded"
    );
  }

  if (
    this.temperatureRange.minCelsius >
    this.temperatureRange.maxCelsius
  ) {
    this.invalidate(
      "temperatureRange",
      "Invalid temperature range"
    );
  }
});

// Indexes
truckSchema.index({ status: 1, isActive: 1 });
truckSchema.index({ "currentLocation.hubId": 1 });
truckSchema.index({ routeHubIds: 1 });

const Truck: Model<ITruck> =
  mongoose.models.Truck ||
  mongoose.model<ITruck>("Truck", truckSchema);

export default Truck;
