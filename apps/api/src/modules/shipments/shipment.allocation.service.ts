
import mongoose from "mongoose";

import Truck from "../trucks/truck.model";
import { TruckStatus } from "../trucks/truck.interface";

import Shipment from "./shipment.model";
import { ShipmentStatus } from "./shipment.interface";

class ShipmentAllocationService {
  // Find temperature-compatible trucks
  async findCompatibleTrucks(shipmentId: string) {
    const shipment = await Shipment.findById(shipmentId);

    if (!shipment) {
      throw new Error("Shipment not found");
    }

    if (shipment.status !== ShipmentStatus.PENDING) {
      throw new Error("Only pending shipments can be allocated");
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

  // Allocate shipment across multiple trucks
  async allocateShipment(shipmentId: string) {
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const shipment = await Shipment.findById(
          shipmentId
        ).session(session);

        if (!shipment) {
          throw new Error("Shipment not found");
        }

        // Idempotency: Return without allocating again
        // if shipment has already been booked.
        if (shipment.status === ShipmentStatus.BOOKED) {
          return;
        }

        if (shipment.status !== ShipmentStatus.PENDING) {
          throw new Error("Shipment is not available for booking");
        }

        const requiredPallets = shipment.palletCount;

        let remainingPallets = requiredPallets;

        const allocations: {
          truckId: mongoose.Types.ObjectId;
          truckNumber: string;
          palletCount: number;
        }[] = [];

        const { minCelsius, maxCelsius } =
          shipment.requiredTemperatureRange;

        // Find compatible trucks
        const trucks = await Truck.find({
          isActive: true,
          status: TruckStatus.AVAILABLE,
          availableCapacity: { $gte: 1 },

          "temperatureRange.minCelsius": { $lte: minCelsius },
          "temperatureRange.maxCelsius": { $gte: maxCelsius },

          currentTemperature: {
            $gte: minCelsius,
            $lte: maxCelsius,
          },
        })
          .sort({ availableCapacity: -1 })
          .session(session);

        // Allocate pallets
        for (const truck of trucks) {
          if (remainingPallets <= 0) {
            break;
          }

          const palletsToAllocate = Math.min(
            remainingPallets,
            truck.availableCapacity
          );

          // Atomic capacity update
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
            { session }
          );

          if (updatedTruck.matchedCount === 0) {
            continue;
          }

          allocations.push({
            truckId: truck._id,
            truckNumber: truck.truckNumber,
            palletCount: palletsToAllocate,
          });

          remainingPallets -= palletsToAllocate;
        }

        // Rollback if enough capacity is unavailable
        if (remainingPallets > 0) {
          throw new Error(
            `Insufficient truck capacity. ${remainingPallets} pallets could not be allocated`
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
          throw new Error("Shipment booking failed");
        }
      });

      return await Shipment.findById(shipmentId);
    } finally {
      await session.endSession();
    }
  }
}

export default new ShipmentAllocationService();
