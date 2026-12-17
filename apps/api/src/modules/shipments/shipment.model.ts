
import mongoose, { Schema, Model } from "mongoose";

import {
  IShipment,
  ShipmentStatus,
  ShipmentPriority,
} from "./shipment.interface";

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

const allocationSchema = new Schema(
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
      uppercase: true,
    },
    palletCount: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

const shipmentSchema = new Schema<IShipment>(
  {
    shipmentNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    cargoType: {
      type: String,
      required: true,
      trim: true,
    },

    palletCount: {
      type: Number,
      required: true,
      min: 1,
    },

    allocatedPallets: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    requiredTemperatureRange: {
      type: temperatureRangeSchema,
      required: true,
    },

    originHubId: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    destinationHubId: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },

    priority: {
      type: String,
      enum: Object.values(ShipmentPriority),
      default: ShipmentPriority.NORMAL,
    },

    status: {
      type: String,
      enum: Object.values(ShipmentStatus),
      default: ShipmentStatus.PENDING,
    },

    allocations: {
      type: [allocationSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: "__v",
  }
);

// Validation
shipmentSchema.pre("validate", function () {
  if (this.allocatedPallets > this.palletCount) {
    this.invalidate(
      "allocatedPallets",
      "Allocated pallets cannot exceed total pallet count"
    );
  }

  if (
    this.requiredTemperatureRange.minCelsius >
    this.requiredTemperatureRange.maxCelsius
  ) {
    this.invalidate(
      "requiredTemperatureRange",
      "Invalid temperature range"
    );
  }

  const totalAllocated = this.allocations.reduce(
    (total, allocation) => total + allocation.palletCount,
    0
  );

  if (totalAllocated !== this.allocatedPallets) {
    this.invalidate(
      "allocations",
      "Allocation total must match allocated pallets"
    );
  }
});

// Indexes
shipmentSchema.index({ status: 1, priority: -1 });
shipmentSchema.index({ originHubId: 1, destinationHubId: 1 });

const Shipment: Model<IShipment> =
  mongoose.models.Shipment ||
  mongoose.model<IShipment>("Shipment", shipmentSchema);

export default Shipment;
