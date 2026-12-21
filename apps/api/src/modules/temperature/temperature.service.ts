
import mongoose from "mongoose";

import TemperatureReading from "./temperature.model";
import TemperatureAlertService from "./temperature-alert.service";

import {
  TemperatureCondition,
} from "./temperature.interface";

import {
  CreateTemperatureReadingInput,
  GetTemperatureReadingsQuery,
} from "./temperature.validation";

import EmergencyService from "../emergencies/emergency.service";

import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import AppError from "../../utils/AppError";

class TemperatureService {
  // =========================================
  // DETERMINE TEMPERATURE CONDITION
  // =========================================
  private getTemperatureCondition(
    temperatureCelsius: number,
    minAllowedCelsius: number,
    maxAllowedCelsius: number
  ): TemperatureCondition {
    if (temperatureCelsius < minAllowedCelsius) {
      return TemperatureCondition.BELOW_RANGE;
    }

    if (temperatureCelsius > maxAllowedCelsius) {
      return TemperatureCondition.ABOVE_RANGE;
    }

    return TemperatureCondition.NORMAL;
  }

  // =========================================
  // CALCULATE TEMPERATURE DEVIATION
  // =========================================
  private getTemperatureDeviation(
    temperatureCelsius: number,
    minAllowedCelsius: number,
    maxAllowedCelsius: number,
    condition: TemperatureCondition
  ): number {
    if (condition === TemperatureCondition.BELOW_RANGE) {
      return minAllowedCelsius - temperatureCelsius;
    }

    if (condition === TemperatureCondition.ABOVE_RANGE) {
      return temperatureCelsius - maxAllowedCelsius;
    }

    return 0;
  }

  // =========================================
  // CREATE TEMPERATURE READING
  // =========================================
  async createTemperatureReading(
    input: CreateTemperatureReadingInput
  ) {
    const {
      truckId,
      shipmentId,
      temperatureCelsius,
      source,
      sensorId,
      recordedAt,
    } = input;

    // 1. Validate ObjectIds
    if (
      !mongoose.Types.ObjectId.isValid(truckId) ||
      !mongoose.Types.ObjectId.isValid(shipmentId)
    ) {
      throw new AppError(
        "Invalid truck or shipment ID",
        400
      );
    }

    // 2. Validate temperature
    if (!Number.isFinite(temperatureCelsius)) {
      throw new AppError(
        "Temperature must be a valid finite number",
        400
      );
    }

    // 3. Find shipment
    const shipment = await Shipment.findById(shipmentId);

    if (!shipment) {
      throw new AppError("Shipment not found", 404);
    }

    // 4. Reject closed shipments
    if (
      shipment.status === "CANCELLED" ||
      shipment.status === "DELIVERED"
    ) {
      throw new AppError(
        "Temperature readings cannot be added to cancelled or delivered shipments",
        400
      );
    }

    // 5. Get shipment temperature requirements
    const minAllowedCelsius =
      shipment.requiredTemperatureRange.minCelsius;

    const maxAllowedCelsius =
      shipment.requiredTemperatureRange.maxCelsius;

    if (
      !Number.isFinite(minAllowedCelsius) ||
      !Number.isFinite(maxAllowedCelsius) ||
      minAllowedCelsius > maxAllowedCelsius
    ) {
      throw new AppError(
        "Shipment has an invalid temperature requirement",
        400
      );
    }

    // 6. Verify truck exists
    const truckExists = await Truck.exists({
      _id: truckId,
    });

    if (!truckExists) {
      throw new AppError(
        "Truck not found",
        404
      );
    }

    // 7. Verify current truck allocation
    const allocation = shipment.allocations.find(
      (item) => item.truckId.toString() === truckId
    );

    if (!allocation || allocation.palletCount <= 0) {
      throw new AppError(
        "Temperature monitoring truck is not currently allocated to this shipment",
        400
      );
    }

    // 8. Determine temperature condition
    const condition = this.getTemperatureCondition(
      temperatureCelsius,
      minAllowedCelsius,
      maxAllowedCelsius
    );

    // 9. Calculate deviation
    const deviationCelsius = this.getTemperatureDeviation(
      temperatureCelsius,
      minAllowedCelsius,
      maxAllowedCelsius,
      condition
    );

    // 10. Validate reading date
    const readingDate = recordedAt
      ? new Date(recordedAt)
      : new Date();

    if (Number.isNaN(readingDate.getTime())) {
      throw new AppError(
        "Invalid temperature reading date",
        400
      );
    }

    if (readingDate.getTime() > Date.now()) {
      throw new AppError(
        "Temperature reading date cannot be in the future",
        400
      );
    }

    // =========================================
    // SAVE TEMPERATURE READING
    // =========================================

    const reading = await TemperatureReading.create({
      truckId,
      shipmentId,
      temperatureCelsius,
      minAllowedCelsius,
      maxAllowedCelsius,
      condition,
      source,
      sensorId,
      recordedAt: readingDate,
    });

    // =========================================
    // AUTOMATIC TEMPERATURE ALERT
    // =========================================

    const alert =
      await TemperatureAlertService.createAlertFromReading(
        reading
      );

    // =========================================
    // AUTOMATIC EMERGENCY INTEGRATION
    // =========================================

    let emergencyResult = null;

    if (condition !== TemperatureCondition.NORMAL) {
      emergencyResult =
        await EmergencyService.createTemperatureDeviationEmergency({
          shipmentId,
          truckId,
          condition,
          temperatureCelsius,
          minAllowedCelsius,
          maxAllowedCelsius,
          deviationCelsius,
        });
    }

    // =========================================
    // POPULATE READING REFERENCES
    // =========================================

    await reading.populate([
      {
        path: "truckId",
        select: "truckNumber status currentLocation",
      },
      {
        path: "shipmentId",
        select: "shipmentNumber customerName status cargoType",
      },
    ]);

    // =========================================
    // RESPONSE
    // =========================================

    return {
      reading,

      alert,

      emergency: emergencyResult?.emergency ?? null,

      emergencyCreated: emergencyResult?.created ?? false,

      message:
        condition === TemperatureCondition.NORMAL
          ? "Temperature reading recorded successfully"
          : "Temperature deviation detected. Alert and emergency processing completed.",

      temperatureStatus: condition,
    };
  }

  // =========================================
  // GET TEMPERATURE READINGS
  // =========================================
  async getTemperatureReadings(
    query: GetTemperatureReadingsQuery
  ) {
    const page = Math.max(
      1,
      Math.floor(Number(query.page) || 1)
    );

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(query.limit) || 10))
    );

    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};

    // Filter by truck
    if (query.truckId) {
      filter.truckId = query.truckId;
    }

    // Filter by shipment
    if (query.shipmentId) {
      filter.shipmentId = query.shipmentId;
    }

    // Filter by condition
    if (query.condition) {
      filter.condition = query.condition;
    }

    // Filter by source
    if (query.source) {
      filter.source = query.source;
    }

    // Filter by recorded date
    if (query.startDate || query.endDate) {
      const recordedAt: {
        $gte?: Date;
        $lte?: Date;
      } = {};

      if (query.startDate) {
        recordedAt.$gte = new Date(query.startDate);
      }

      if (query.endDate) {
        recordedAt.$lte = new Date(query.endDate);
      }

      filter.recordedAt = recordedAt;
    }

    const [readings, total] = await Promise.all([
      TemperatureReading.find(filter)
        .populate(
          "truckId",
          "truckNumber status currentLocation"
        )
        .populate(
          "shipmentId",
          "shipmentNumber customerName status cargoType"
        )
        .sort({
          recordedAt: -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      TemperatureReading.countDocuments(filter),
    ]);

    return {
      readings,

      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export default new TemperatureService();
