
import mongoose from "mongoose";

import Truck from "../trucks/truck.model";
import { TruckStatus } from "../trucks/truck.interface";

import TruckCapacityReservationService from "../trucks/truck-capacity-reservation.service";

import Shipment from "./shipment.model";
import { ShipmentStatus } from "./shipment.interface";

import IdempotencyService from "../idempotency/idempotency.service";
import { IdempotencyStatus } from "../idempotency/idempotency.interface";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

import AppError from "../../utils/AppError";

interface IAllocationResult {
  statusCode: number;
  body: Record<string, unknown>;
}

interface ITruckAllocation {
  truckId: mongoose.Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}

class ShipmentAllocationService {
  private readonly idempotencyScope = "SHIPMENT_ALLOCATE";

  // Find temperature-compatible trucks
  async findCompatibleTrucks(shipmentId: string) {
    const shipment = await Shipment.findById(shipmentId);

    if (!shipment) {
      throw new AppError("Shipment not found", 404);
    }

    if (shipment.status !== ShipmentStatus.PENDING) {
      throw new AppError(
        "Only pending shipments can be allocated",
        400
      );
    }

    const { minCelsius, maxCelsius } =
      shipment.requiredTemperatureRange;

    return Truck.find({
      isActive: true,
      status: TruckStatus.AVAILABLE,
      availableCapacity: { $gte: 1 },

      "temperatureRange.minCelsius": { $lte: minCelsius },
      "temperatureRange.maxCelsius": { $gte: maxCelsius },

      currentTemperature: {
        $gte: minCelsius,
        $lte: maxCelsius,
      },
    }).sort({ availableCapacity: -1 });
  }

  // Replay a previously completed request
  private async replayRequest(
    key: string,
    requestHash: string
  ): Promise<IAllocationResult | null> {
    const existingRecord = await IdempotencyService.findByKey(
      key,
      this.idempotencyScope
    );

    if (!existingRecord) {
      return null;
    }

    if (existingRecord.requestHash !== requestHash) {
      throw new AppError(
        "Idempotency key has already been used with a different request",
        409
      );
    }

    if (existingRecord.status === IdempotencyStatus.PROCESSING) {
      throw new AppError(
        "Request is currently being processed",
        409
      );
    }

    if (
      !existingRecord.responseStatus ||
      !existingRecord.responseBody
    ) {
      throw new AppError(
        "Stored idempotency response is unavailable",
        500
      );
    }

    return {
      statusCode: existingRecord.responseStatus,
      body: existingRecord.responseBody,
    };
  }

  // Allocate shipment across multiple trucks with idempotency
  async allocateShipment(
    shipmentId: string,
    idempotencyKey: string
  ): Promise<IAllocationResult> {
    if (!mongoose.Types.ObjectId.isValid(shipmentId)) {
      throw new AppError("Invalid shipment ID", 400);
    }

    const requestHash = IdempotencyService.generateRequestHash({
      shipmentId,
    });

    // Check for a previously completed request
    const previousResult = await this.replayRequest(
      idempotencyKey,
      requestHash
    );

    if (previousResult) {
      return previousResult;
    }

    const session = await mongoose.startSession();

    try {
      const transactionResult =
        await session.withTransaction<IAllocationResult>(
          async () => {
            // Check the idempotency key again inside transaction
            const existingRecord =
              await IdempotencyService.findByKey(
                idempotencyKey,
                this.idempotencyScope,
                session
              );

            if (existingRecord) {
              if (existingRecord.requestHash !== requestHash) {
                throw new AppError(
                  "Idempotency key has already been used with a different request",
                  409
                );
              }

              if (
                existingRecord.status ===
                IdempotencyStatus.COMPLETED
              ) {
                if (
                  !existingRecord.responseStatus ||
                  !existingRecord.responseBody
                ) {
                  throw new AppError(
                    "Stored idempotency response is unavailable",
                    500
                  );
                }

                return {
                  statusCode: existingRecord.responseStatus,
                  body: existingRecord.responseBody,
                };
              }

              throw new AppError(
                "Request is currently being processed",
                409
              );
            }

            // Find shipment
            const shipment = await Shipment.findById(
              shipmentId
            ).session(session);

            if (!shipment) {
              throw new AppError("Shipment not found", 404);
            }

            if (shipment.status !== ShipmentStatus.PENDING) {
              throw new AppError(
                "Shipment is not available for booking",
                400
              );
            }

            // Create idempotency processing record
            await IdempotencyService.createProcessingRecord(
              {
                key: idempotencyKey,
                scope: this.idempotencyScope,
                resourceId: shipment._id.toString(),
                requestHash,
              },
              session
            );

            const requiredPallets = shipment.palletCount;
            let remainingPallets = requiredPallets;

            const allocations: ITruckAllocation[] = [];

            const { minCelsius, maxCelsius } =
              shipment.requiredTemperatureRange;

            // Find compatible trucks
            const trucks = await Truck.find({
              isActive: true,
              status: TruckStatus.AVAILABLE,
              availableCapacity: { $gte: 1 },

              "temperatureRange.minCelsius": {
                $lte: minCelsius,
              },

              "temperatureRange.maxCelsius": {
                $gte: maxCelsius,
              },

              currentTemperature: {
                $gte: minCelsius,
                $lte: maxCelsius,
              },
            })
              .sort({ availableCapacity: -1 })
              .session(session);

            // Allocate pallets across multiple trucks
            for (const truck of trucks) {
              if (remainingPallets <= 0) {
                break;
              }

              const palletsToAllocate = Math.min(
                remainingPallets,
                truck.availableCapacity
              );

              // Atomically reserve truck capacity
              const updatedTruck = await Truck.updateOne(
                {
                  _id: truck._id,
                  isActive: true,
                  status: TruckStatus.AVAILABLE,

                  availableCapacity: {
                    $gte: palletsToAllocate,
                  },

                  "temperatureRange.minCelsius": {
                    $lte: minCelsius,
                  },

                  "temperatureRange.maxCelsius": {
                    $gte: maxCelsius,
                  },

                  currentTemperature: {
                    $gte: minCelsius,
                    $lte: maxCelsius,
                  },
                },
                {
                  $inc: {
                    availableCapacity: -palletsToAllocate,
                    reservedCapacity: palletsToAllocate,
                  },
                },
                {
                  session,
                  runValidators: true,
                }
              );

              if (updatedTruck.modifiedCount !== 1) {
                continue;
              }

              // Create shipment-owned reservation in the same transaction
              await TruckCapacityReservationService.addReservation({
                shipmentId: shipment._id,
                truckId: truck._id,
                truckNumber: truck.truckNumber,
                quantity: palletsToAllocate,
                session,
              });

              allocations.push({
                truckId: truck._id,
                truckNumber: truck.truckNumber,
                palletCount: palletsToAllocate,
              });

              remainingPallets -= palletsToAllocate;
            }

            // Rollback if capacity is insufficient
            if (remainingPallets > 0) {
              throw new AppError(
                `Insufficient truck capacity. ${remainingPallets} pallets could not be allocated`,
                400
              );
            }

            // Update shipment
            const updatedShipment = await Shipment.updateOne(
              {
                _id: shipment._id,
                status: ShipmentStatus.PENDING,
              },
              {
                $set: {
                  allocatedPallets: requiredPallets,
                  allocations,
                  status: ShipmentStatus.BOOKED,
                },
              },
              { session }
            );

            if (updatedShipment.matchedCount === 0) {
              throw new AppError(
                "Shipment booking failed",
                409
              );
            }

            // Retrieve updated shipment
            const bookedShipment = await Shipment.findById(
              shipment._id
            ).session(session);

            if (!bookedShipment) {
              throw new AppError(
                "Updated shipment could not be retrieved",
                500
              );
            }

            // Build response body
            const responseBody: Record<string, unknown> = {
              success: true,
              message: "Shipment allocated successfully",
              data: bookedShipment.toObject(),
            };

            // Create audit log in the same transaction
            await AuditLogService.createAuditLog(
              {
                action: AuditAction.SHIPMENT_ALLOCATED,
                resourceType: "SHIPMENT",
                resourceId: shipment._id.toString(),
                actor: "SYSTEM",
                description: `Shipment ${shipment.shipmentNumber} allocated successfully`,
                metadata: {
                  shipmentNumber: shipment.shipmentNumber,
                  palletCount: requiredPallets,
                  allocations: allocations.map((allocation) => ({
                    truckId: allocation.truckId.toString(),
                    truckNumber: allocation.truckNumber,
                    palletCount: allocation.palletCount,
                  })),
                },
              },
              session
            );

            // Save the exact response in the same transaction
            await IdempotencyService.completeRequest(
              {
                key: idempotencyKey,
                scope: this.idempotencyScope,
                responseStatus: 200,
                responseBody,
              },
              session
            );

            return {
              statusCode: 200,
              body: responseBody,
            };
          }
        );

      if (!transactionResult) {
        throw new AppError(
          "Shipment allocation transaction failed",
          500
        );
      }

      return transactionResult;
    } catch (error) {
      // Handle duplicate key from concurrent requests
      const isDuplicateKey =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000;

      if (isDuplicateKey) {
        const replayedResult = await this.replayRequest(
          idempotencyKey,
          requestHash
        );

        if (replayedResult) {
          return replayedResult;
        }
      }

      throw error;
    } finally {
      await session.endSession();
    }
  }
}

export default new ShipmentAllocationService();
