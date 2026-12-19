
import mongoose, {
  Document,
  Schema,
  Types,
} from "mongoose";

export interface ITruckCapacityReservation extends Document {
  shipmentId: Types.ObjectId;
  truckId: Types.ObjectId;
  truckNumber: string;
  reservedPallets: number;
  createdAt: Date;
  updatedAt: Date;
}

const truckCapacityReservationSchema =
  new Schema<ITruckCapacityReservation>(
    {
      shipmentId: {
        type: Schema.Types.ObjectId,
        ref: "Shipment",
        required: true,
      },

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

      // Currently reserved pallets belonging to this shipment
      reservedPallets: {
        type: Number,
        required: true,
        min: 0,
        default: 0,
      },
    },
    {
      timestamps: true,
      versionKey: false,
    }
  );

// One reservation record per shipment and truck
truckCapacityReservationSchema.index(
  {
    shipmentId: 1,
    truckId: 1,
  },
  {
    unique: true,
  }
);

// Find reservations belonging to a truck
truckCapacityReservationSchema.index({
  truckId: 1,
});

// Find all reservations belonging to a shipment
truckCapacityReservationSchema.index({
  shipmentId: 1,
});

const TruckCapacityReservation =
  mongoose.models.TruckCapacityReservation ||
  mongoose.model<ITruckCapacityReservation>(
    "TruckCapacityReservation",
    truckCapacityReservationSchema
  );

export default TruckCapacityReservation;
