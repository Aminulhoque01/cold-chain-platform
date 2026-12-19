
import mongoose from "mongoose";

import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import { EmergencyStatus } from "../emergencies/emergency.interface";
import { ShipmentStatus } from "../shipments/shipment.interface";
import { TruckStatus } from "../trucks/truck.interface";

import AppError from "../../utils/AppError";

import {
  IRescueAffectedTruck,
  IRescueAssignment,
} from "./rescue.interface";

interface ITruckCandidate {
  truckId: mongoose.Types.ObjectId;
  truckNumber: string;
  availableCapacity: number;
  score: number;
  currentHubId: string;
}

class RescuePlannerService {
  private readonly plannerVersion = "1.0.0";

  // Check whether truck temperature range supports cargo requirements
  private isTemperatureCompatible(
    truckMin: number,
    truckMax: number,
    currentTemperature: number,
    cargoMin: number,
    cargoMax: number
  ): boolean {
    const rangeCompatible =
      truckMin <= cargoMin && truckMax >= cargoMax;

    const currentTemperatureCompatible =
      currentTemperature >= cargoMin &&
      currentTemperature <= cargoMax;

    return rangeCompatible && currentTemperatureCompatible;
  }

  // Check whether truck route covers shipment route
  private isRouteCompatible(
    routeHubIds: string[],
    originHubId: string,
    destinationHubId: string
  ): boolean {
    return (
      routeHubIds.includes(originHubId) &&
      routeHubIds.includes(destinationHubId)
    );
  }

  // Calculate deterministic compatibility score
  private calculateScore(
    availableCapacity: number,
    requiredPallets: number,
    currentHubId: string,
    originHubId: string
  ): number {
    const capacityScore =
      Math.min(availableCapacity / requiredPallets, 1) * 80;

    const locationScore =
      currentHubId === originHubId ? 20 : 10;

    return Math.round(capacityScore + locationScore);
  }

  // Generate rescue recommendation
  async generateRescueRecommendation(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    // Find emergency
    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    if (
      emergency.status === EmergencyStatus.RESOLVED ||
      emergency.status === EmergencyStatus.CANCELLED
    ) {
      throw new AppError(
        "Cannot generate rescue plan for a resolved or cancelled emergency",
        400
      );
    }

    if (!emergency.affectedTrucks.length) {
      throw new AppError(
        "Emergency has no affected trucks",
        400
      );
    }

    // Find shipment
    const shipment = await Shipment.findById(emergency.shipmentId);

    if (!shipment) {
      throw new AppError("Shipment not found", 404);
    }

    if (
      shipment.status !== ShipmentStatus.DISRUPTED
    ) {
      throw new AppError(
        "Shipment must be DISRUPTED before rescue planning",
        400
      );
    }

    // Validate affected trucks against current shipment allocations
    const affectedTrucks: IRescueAffectedTruck[] =
      emergency.affectedTrucks.map((affectedTruck) => {
        const allocation = shipment.allocations.find(
          (item) =>
            item.truckId.toString() ===
            affectedTruck.truckId.toString()
        );

        if (!allocation) {
          throw new AppError(
            `Affected truck ${affectedTruck.truckNumber} is not allocated to this shipment`,
            400
          );
        }

        if (affectedTruck.palletCount > allocation.palletCount) {
          throw new AppError(
            `Affected pallet count exceeds allocation for ${allocation.truckNumber}`,
            400
          );
        }

        return {
          truckId: allocation.truckId,
          truckNumber: allocation.truckNumber,
          palletCount: affectedTruck.palletCount,
        };
      });

    const requiredPallets = affectedTrucks.reduce(
      (total, truck) => total + truck.palletCount,
      0
    );

    if (
      !Number.isSafeInteger(requiredPallets) ||
      requiredPallets <= 0
    ) {
      throw new AppError(
        "Invalid total affected pallet count",
        400
      );
    }

    // Exclude affected trucks from replacement candidates
    const affectedTruckIds = affectedTrucks.map(
      (truck) => truck.truckId
    );

    // Find active trucks with spare capacity
    const availableTrucks = await Truck.find({
      _id: { $nin: affectedTruckIds },
      isActive: true,
      status: {
        $in: [
          TruckStatus.AVAILABLE,
          TruckStatus.IN_TRANSIT,
        ],
      },
      availableCapacity: { $gt: 0 },
    });

    const candidates: ITruckCandidate[] = [];

    for (const truck of availableTrucks) {
      const temperatureCompatible =
        this.isTemperatureCompatible(
          truck.temperatureRange.minCelsius,
          truck.temperatureRange.maxCelsius,
          truck.currentTemperature,
          shipment.requiredTemperatureRange.minCelsius,
          shipment.requiredTemperatureRange.maxCelsius
        );

      if (!temperatureCompatible) {
        continue;
      }

      const routeCompatible =
        this.isRouteCompatible(
          truck.routeHubIds,
          shipment.originHubId,
          shipment.destinationHubId
        );

      if (!routeCompatible) {
        continue;
      }

      const score = this.calculateScore(
        truck.availableCapacity,
        requiredPallets,
        truck.currentLocation.hubId,
        shipment.originHubId
      );

      candidates.push({
        truckId: truck._id,
        truckNumber: truck.truckNumber,
        availableCapacity: truck.availableCapacity,
        score,
        currentHubId: truck.currentLocation.hubId,
      });
    }

    // Highest score first; use capacity as tie-breaker
    candidates.sort(
      (a, b) =>
        b.score - a.score ||
        b.availableCapacity - a.availableCapacity ||
        a.truckNumber.localeCompare(b.truckNumber)
    );

    // Build split allocation recommendation
    let remainingPallets = requiredPallets;

    const assignments: IRescueAssignment[] = [];

    for (const candidate of candidates) {
      if (remainingPallets <= 0) {
        break;
      }

      const palletCount = Math.min(
        candidate.availableCapacity,
        remainingPallets
      );

      assignments.push({
        truckId: candidate.truckId,
        truckNumber: candidate.truckNumber,
        palletCount,
        score: candidate.score,
        compatibility: {
          temperatureCompatible: true,
          routeCompatible: true,
          capacityAvailable: candidate.availableCapacity,
        },
        reasons: [
          "Truck temperature range supports cargo requirements",
          "Current truck temperature is within cargo requirements",
          "Truck route covers shipment origin and destination",
          `Available capacity: ${candidate.availableCapacity} pallets`,
          `Current hub: ${candidate.currentHubId}`,
        ],
      });

      remainingPallets -= palletCount;
    }

    const allocatedPallets =
      requiredPallets - remainingPallets;

    return {
      emergencyId: emergency._id,
      shipmentId: shipment._id,

      status:
        remainingPallets === 0 ? "PROPOSED" : "FAILED",

      affectedTrucks,

      requiredPallets,
      allocatedPallets,
      unallocatedPallets: remainingPallets,

      assignments,

      plannerVersion: this.plannerVersion,
      generatedAt: new Date(),

      message:
        remainingPallets === 0
          ? "A complete rescue recommendation was generated"
          : "No complete rescue allocation is available. Some pallets remain unallocated.",
    };
  }
}

export default new RescuePlannerService();
