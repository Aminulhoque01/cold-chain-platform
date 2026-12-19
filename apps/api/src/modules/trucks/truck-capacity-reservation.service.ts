
import mongoose, {
  ClientSession,
  Types,
} from "mongoose";

import TruckCapacityReservation from "./truck-capacity-reservation.model";

import AppError from "../../utils/AppError";

interface IReservationPayload {
  shipmentId: Types.ObjectId;
  truckId: Types.ObjectId;
  truckNumber: string;
  quantity: number;
  session: ClientSession;
}

class TruckCapacityReservationService {
  // Validate reservation payload
  private validatePayload(
    payload: IReservationPayload
  ): void {
    if (
      !Types.ObjectId.isValid(payload.shipmentId) ||
      !Types.ObjectId.isValid(payload.truckId)
    ) {
      throw new AppError(
        "Invalid shipment ID or truck ID for capacity reservation",
        400
      );
    }

    if (
      !payload.truckNumber ||
      payload.truckNumber.trim().length < 2
    ) {
      throw new AppError(
        "Invalid truck number for capacity reservation",
        400
      );
    }

    if (
      !Number.isSafeInteger(payload.quantity) ||
      payload.quantity <= 0
    ) {
      throw new AppError(
        "Reservation quantity must be a positive safe integer",
        400
      );
    }

    if (
      !payload.session ||
      !payload.session.inTransaction()
    ) {
      throw new AppError(
        "An active database transaction is required for capacity reservation",
        500
      );
    }
  }

  // Add or increase reservation for a specific shipment and truck
  async addReservation(
    payload: IReservationPayload
  ) {
    this.validatePayload(payload);

    const reservation =
      await TruckCapacityReservation.findOneAndUpdate(
        {
          shipmentId: payload.shipmentId,
          truckId: payload.truckId,
        },
        {
          $set: {
            truckNumber: payload.truckNumber.trim(),
          },
          $inc: {
            reservedPallets: payload.quantity,
          },
        },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
          setDefaultsOnInsert: true,
          session: payload.session,
        }
      );

    if (!reservation) {
      throw new AppError(
        "Unable to create or update truck capacity reservation",
        500
      );
    }

    return reservation;
  }

  // Release reservation belonging to a specific shipment and truck
  async releaseReservation(
    payload: IReservationPayload
  ) {
    this.validatePayload(payload);

    const reservation =
      await TruckCapacityReservation.findOneAndUpdate(
        {
          shipmentId: payload.shipmentId,
          truckId: payload.truckId,
          truckNumber: payload.truckNumber.trim(),
          reservedPallets: {
            $gte: payload.quantity,
          },
        },
        {
          $inc: {
            reservedPallets: -payload.quantity,
          },
        },
        {
          returnDocument: "after",
          runValidators: true,
          session: payload.session,
        }
      );

    if (!reservation) {
      throw new AppError(
        `Insufficient reservation owned by shipment ${payload.shipmentId} for truck ${payload.truckNumber}`,
        409
      );
    }

    return reservation;
  }

  // Retrieve reservation for a specific shipment and truck
  async getReservation(
    shipmentId: Types.ObjectId,
    truckId: Types.ObjectId,
    session?: ClientSession
  ) {
    if (
      !Types.ObjectId.isValid(shipmentId) ||
      !Types.ObjectId.isValid(truckId)
    ) {
      throw new AppError(
        "Invalid shipment ID or truck ID",
        400
      );
    }

    const query = TruckCapacityReservation.findOne({
      shipmentId,
      truckId,
    });

    if (session) {
      query.session(session);
    }

    return query;
  }

  // Retrieve all reservations belonging to a shipment
  async getShipmentReservations(
    shipmentId: Types.ObjectId,
    session?: ClientSession
  ) {
    if (!Types.ObjectId.isValid(shipmentId)) {
      throw new AppError("Invalid shipment ID", 400);
    }

    const query = TruckCapacityReservation.find({
      shipmentId,
    }).sort({ createdAt: 1 });

    if (session) {
      query.session(session);
    }

    return query;
  }
}

export default new TruckCapacityReservationService();
