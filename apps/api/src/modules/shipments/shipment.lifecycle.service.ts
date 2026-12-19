
import mongoose from "mongoose";

import Shipment from "./shipment.model";
import { ShipmentStatus } from "./shipment.interface";

import Truck from "../trucks/truck.model";

import TruckCapacityReservationService from "../trucks/truck-capacity-reservation.service";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

import {
  CancelShipmentInput,
  DeliverShipmentInput,
} from "./shipment.lifecycle.validation";

interface IReleasedReservation {
  truckId: string;
  truckNumber: string;
  palletCount: number;
}

class ShipmentLifecycleService {
  // Validate positive safe integer
  private isValidPalletCount(value: number): boolean {
    return Number.isSafeInteger(value) && value > 0;
  }

  // Normalize truck number
  private normalizeTruckNumber(value: string): string {
    return value.trim().toUpperCase();
  }

  // Validate and release only reservations owned by this shipment.
  // Must always execute inside an active MongoDB transaction.
  private async releaseShipmentReservations(
    shipment: InstanceType<typeof Shipment>,
    actor: string,
    reason: string,
    session: mongoose.ClientSession
  ): Promise<IReleasedReservation[]> {
    if (!session.inTransaction()) {
      throw new AppError(
        "An active database transaction is required",
        500
      );
    }

    const allocations = shipment.allocations;

    const reservations =
      await TruckCapacityReservationService.getShipmentReservations(
        shipment._id,
        session
      );

    // Build an active reservation map.
    const reservationMap = new Map<
      string,
      {
        truckNumber: string;
        reservedPallets: number;
      }
    >();

    for (const reservation of reservations) {
      if (
        !Number.isSafeInteger(reservation.reservedPallets) ||
        reservation.reservedPallets < 0
      ) {
        throw new AppError(
          `Invalid reservation quantity for ${reservation.truckNumber}`,
          409
        );
      }

      if (reservation.reservedPallets === 0) {
        continue;
      }

      const truckId = reservation.truckId.toString();

      if (reservationMap.has(truckId)) {
        throw new AppError(
          `Duplicate reservation found for ${reservation.truckNumber}`,
          409
        );
      }

      reservationMap.set(truckId, {
        truckNumber: reservation.truckNumber,
        reservedPallets: reservation.reservedPallets,
      });
    }

    // PENDING shipments must not have allocations or active reservations.
    if (shipment.status === ShipmentStatus.PENDING) {
      if (
        shipment.allocatedPallets !== 0 ||
        allocations.length !== 0 ||
        reservationMap.size !== 0
      ) {
        throw new AppError(
          "Pending shipment contains unexpected truck allocations or reservations",
          409
        );
      }

      return [];
    }

    // Validate current shipment allocation totals.
    if (
      !this.isValidPalletCount(shipment.palletCount) ||
      !this.isValidPalletCount(shipment.allocatedPallets) ||
      shipment.allocatedPallets !== shipment.palletCount ||
      allocations.length === 0
    ) {
      throw new AppError(
        "Shipment does not have a complete and valid truck allocation",
        409
      );
    }

    const allocationTruckIds = new Set<string>();

    const allocationTotal = allocations.reduce(
      (total, allocation) => {
        const truckId = allocation.truckId.toString();

        if (
          !this.isValidPalletCount(allocation.palletCount) ||
          allocationTruckIds.has(truckId)
        ) {
          throw new AppError(
            "Shipment contains an invalid or duplicate truck allocation",
            409
          );
        }

        allocationTruckIds.add(truckId);

        return total + allocation.palletCount;
      },
      0
    );

    if (
      !Number.isSafeInteger(allocationTotal) ||
      allocationTotal !== shipment.allocatedPallets
    ) {
      throw new AppError(
        "Shipment allocation total is inconsistent",
        409
      );
    }

    // Every allocation must match its shipment-owned reservation.
    for (const allocation of allocations) {
      const truckId = allocation.truckId.toString();

      const reservation = reservationMap.get(truckId);

      if (
        !reservation ||
        reservation.reservedPallets !== allocation.palletCount ||
        this.normalizeTruckNumber(reservation.truckNumber) !==
          this.normalizeTruckNumber(allocation.truckNumber)
      ) {
        throw new AppError(
          `Reservation Ledger does not match shipment allocation for ${allocation.truckNumber}`,
          409
        );
      }
    }

    // No extra reservation should exist outside shipment allocations.
    if (reservationMap.size !== allocations.length) {
      throw new AppError(
        "Shipment has extra reservations not present in its allocation list",
        409
      );
    }

    const releasedReservations: IReleasedReservation[] = [];

    // Release each shipment-owned reservation atomically.
    for (const allocation of allocations) {
      const quantity = allocation.palletCount;

      const truckNumber = allocation.truckNumber;

      // 1. Release this shipment's own ledger reservation.
      await TruckCapacityReservationService.releaseReservation({
        shipmentId: shipment._id,
        truckId: allocation.truckId,
        truckNumber,
        quantity,
        session,
      });

      // 2. Update aggregate truck capacity.
      // Do not require isActive: false here, because an inactive
      // truck may still need its existing reservations released.
      const releaseResult = await Truck.updateOne(
        {
          _id: allocation.truckId,
          truckNumber,

          reservedCapacity: {
            $gte: quantity,
          },

          $expr: {
            $lte: [
              {
                $add: [
                  "$availableCapacity",
                  quantity,
                ],
              },
              "$totalCapacity",
            ],
          },
        },
        {
          $inc: {
            availableCapacity: quantity,
            reservedCapacity: -quantity,
          },
        },
        {
          session,
          runValidators: true,
        }
      );

      if (releaseResult.modifiedCount !== 1) {
        throw new AppError(
          `Unable to release reserved capacity for ${truckNumber}`,
          409
        );
      }

      releasedReservations.push({
        truckId: allocation.truckId.toString(),
        truckNumber,
        palletCount: quantity,
      });

      // 3. Record capacity release audit.
      await AuditLogService.createAuditLog(
        {
          action: AuditAction.TRUCK_CAPACITY_RELEASED,
          resourceType: "TRUCK",
          resourceId: allocation.truckId.toString(),
          actor,
          description:
            "Shipment-owned truck capacity released during shipment lifecycle transition",
          metadata: {
            shipmentId: shipment._id.toString(),
            shipmentNumber: shipment.shipmentNumber,
            truckNumber,
            palletCount: quantity,
            reason,
          },
        },
        session
      );
    }

    return releasedReservations;
  }

  // Cancel shipment
  async cancelShipment(
    shipmentId: string,
    payload: CancelShipmentInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(shipmentId)) {
      throw new AppError("Invalid shipment ID", 400);
    }

    const actor = payload.cancelledBy.trim();

    const session = await mongoose.startSession();

    try {
      const result = await session.withTransaction(async () => {
        // 1. Read current shipment.
        const currentShipment = await Shipment.findById(
          shipmentId
        ).session(session);

        if (!currentShipment) {
          throw new AppError("Shipment not found", 404);
        }

        const previousStatus = currentShipment.status;

        // Only PENDING and BOOKED shipments may be cancelled.
        // DISRUPTED shipments must follow the emergency workflow.
        if (
          previousStatus !== ShipmentStatus.PENDING &&
          previousStatus !== ShipmentStatus.BOOKED
        ) {
          throw new AppError(
            `Cannot cancel shipment with status ${previousStatus}`,
            409
          );
        }

        // 2. Atomically claim the shipment lifecycle transition.
        const cancelledShipment =
          await Shipment.findOneAndUpdate(
            {
              _id: shipmentId,
              status: previousStatus,
            },
            {
              $set: {
                status: ShipmentStatus.CANCELLED,
              },
            },
            {
              returnDocument: "after",
              runValidators: true,
              session,
            }
          );

        if (!cancelledShipment) {
          throw new AppError(
            "Shipment status changed or shipment was already processed",
            409
          );
        }

        // 3. Release only this shipment's reservations.
        // The previous status is used to determine the expected allocation state.
        const releasedReservations =
          await this.releaseShipmentReservations(
            {
              ...cancelledShipment.toObject(),
              status: previousStatus,
            } as InstanceType<typeof Shipment>,
            actor,
            "SHIPMENT_CANCELLED",
            session
          );

        // 4. Record shipment cancellation audit.
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.SHIPMENT_CANCELLED,
            resourceType: "SHIPMENT",
            resourceId: cancelledShipment._id.toString(),
            actor,
            description:
              `Shipment ${cancelledShipment.shipmentNumber} cancelled`,
            metadata: {
              shipmentNumber: cancelledShipment.shipmentNumber,
              previousStatus,
              newStatus: ShipmentStatus.CANCELLED,
              reason: payload.reason,
              releasedReservations,
            },
          },
          session
        );

        return {
          shipment: cancelledShipment,
          releasedReservations,
          message: "Shipment cancelled successfully",
        };
      });

      if (!result) {
        throw new AppError(
          "Shipment cancellation failed",
          500
        );
      }

      return result;
    } finally {
      await session.endSession();
    }
  }

  // Deliver shipment
  async deliverShipment(
    shipmentId: string,
    payload: DeliverShipmentInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(shipmentId)) {
      throw new AppError("Invalid shipment ID", 400);
    }

    const actor = payload.deliveredBy.trim();

    const session = await mongoose.startSession();

    try {
      const result = await session.withTransaction(async () => {
        // 1. Find shipment.
        const currentShipment = await Shipment.findById(
          shipmentId
        ).session(session);

        if (!currentShipment) {
          throw new AppError("Shipment not found", 404);
        }

        const previousStatus = currentShipment.status;

        // Delivery is permitted only after physical transfer confirmation
        // has moved the shipment into IN_TRANSIT.
        if (previousStatus !== ShipmentStatus.IN_TRANSIT) {
          throw new AppError(
            `Only IN_TRANSIT shipments can be delivered. Current status: ${previousStatus}`,
            409
          );
        }

        // 2. Atomically claim the delivery transition.
        const deliveredShipment =
          await Shipment.findOneAndUpdate(
            {
              _id: shipmentId,
              status: ShipmentStatus.IN_TRANSIT,
            },
            {
              $set: {
                status: ShipmentStatus.DELIVERED,
              },
            },
            {
              returnDocument: "after",
              runValidators: true,
              session,
            }
          );

        if (!deliveredShipment) {
          throw new AppError(
            "Shipment status changed or shipment was already delivered",
            409
          );
        }

        // 3. Release shipment-owned reservations.
        const releasedReservations =
          await this.releaseShipmentReservations(
            deliveredShipment,
            actor,
            "SHIPMENT_DELIVERED",
            session
          );

        // 4. Record delivery audit.
        await AuditLogService.createAuditLog(
          {
            action: AuditAction.SHIPMENT_DELIVERED,
            resourceType: "SHIPMENT",
            resourceId: deliveredShipment._id.toString(),
            actor,
            description:
              `Shipment ${deliveredShipment.shipmentNumber} delivered successfully`,
            metadata: {
              shipmentNumber: deliveredShipment.shipmentNumber,
              previousStatus,
              newStatus: ShipmentStatus.DELIVERED,
              deliveryReference: payload.deliveryReference,
              notes: payload.notes ?? null,
              releasedReservations,
            },
          },
          session
        );

        return {
          shipment: deliveredShipment,
          releasedReservations,
          message: "Shipment delivered successfully",
        };
      });

      if (!result) {
        throw new AppError(
          "Shipment delivery failed",
          500
        );
      }

      return result;
    } finally {
      await session.endSession();
    }
  }
}

export default new ShipmentLifecycleService();
