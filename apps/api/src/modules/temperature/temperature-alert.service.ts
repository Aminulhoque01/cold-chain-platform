
import mongoose from "mongoose";

import TemperatureAlert from "./temperature-alert.model";
import TemperatureReading from "./temperature.model";

import {
  TemperatureCondition,
} from "./temperature.interface";

import {
  TemperatureAlertStatus,
} from "./temperature-alert.interface";

import {
  GetTemperatureAlertsQuery,
  AcknowledgeTemperatureAlertInput,
  ResolveTemperatureAlertInput,
} from "./temperature-alert.validation";

import AppError from "../../utils/AppError";

class TemperatureAlertService {
  // =========================================
  // CREATE ALERT FROM TEMPERATURE READING
  // =========================================
  async createAlertFromReading(reading: any) {
    // Normal readings do not generate alerts
    if (reading.condition === TemperatureCondition.NORMAL) {
      return null;
    }

    // Calculate deviation
    let deviationCelsius = 0;
    let message = "";

    if (reading.condition === TemperatureCondition.BELOW_RANGE) {
      deviationCelsius =
        reading.minAllowedCelsius - reading.temperatureCelsius;

      message = `Temperature is ${deviationCelsius.toFixed(
        2
      )}°C below the allowed minimum. Current: ${
        reading.temperatureCelsius
      }°C, Minimum: ${reading.minAllowedCelsius}°C.`;
    } else if (
      reading.condition === TemperatureCondition.ABOVE_RANGE
    ) {
      deviationCelsius =
        reading.temperatureCelsius - reading.maxAllowedCelsius;

      message = `Temperature is ${deviationCelsius.toFixed(
        2
      )}°C above the allowed maximum. Current: ${
        reading.temperatureCelsius
      }°C, Maximum: ${reading.maxAllowedCelsius}°C.`;
    }

    if (deviationCelsius <= 0) {
      throw new AppError(
        "Invalid temperature deviation calculation",
        400
      );
    }

    // One reading must create only one alert
    try {
      const alert = await TemperatureAlert.findOneAndUpdate(
        {
          readingId: reading._id,
        },
        {
          $setOnInsert: {
            readingId: reading._id,
            truckId: reading.truckId,
            shipmentId: reading.shipmentId,
            condition: reading.condition,
            temperatureCelsius: reading.temperatureCelsius,
            minAllowedCelsius: reading.minAllowedCelsius,
            maxAllowedCelsius: reading.maxAllowedCelsius,
            deviationCelsius,
            message,
            status: TemperatureAlertStatus.OPEN,
            triggeredAt: reading.recordedAt,
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );

      return alert;
    } catch (error: unknown) {
      // Handle a concurrent duplicate creation attempt
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        return TemperatureAlert.findOne({
          readingId: reading._id,
        });
      }

      throw error;
    }
  }

  // =========================================
  // GET ALL TEMPERATURE ALERTS
  // =========================================
  async getTemperatureAlerts(
    query: GetTemperatureAlertsQuery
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

    const filter: Record<string, any> = {};

    // Filter by truck
    if (query.truckId) {
      filter.truckId = query.truckId;
    }

    // Filter by shipment
    if (query.shipmentId) {
      filter.shipmentId = query.shipmentId;
    }

    // Filter by temperature condition
    if (query.condition) {
      filter.condition = query.condition;
    }

    // Filter by alert status
    if (query.status) {
      filter.status = query.status;
    }

    // Filter by date range
    if (query.startDate || query.endDate) {
      filter.triggeredAt = {};

      if (query.startDate) {
        filter.triggeredAt.$gte = new Date(query.startDate);
      }

      if (query.endDate) {
        filter.triggeredAt.$lte = new Date(query.endDate);
      }
    }

    const [alerts, total] = await Promise.all([
      TemperatureAlert.find(filter)
        .populate(
          "readingId",
          "temperatureCelsius condition recordedAt source"
        )
        .populate(
          "truckId",
          "truckNumber status currentLocation"
        )
        .populate(
          "shipmentId",
          "shipmentNumber customerName status cargoType"
        )
        .sort({
          triggeredAt: -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      TemperatureAlert.countDocuments(filter),
    ]);

    return {
      alerts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // =========================================
  // GET SINGLE TEMPERATURE ALERT
  // =========================================
  async getTemperatureAlertById(alertId: string) {
    if (!mongoose.Types.ObjectId.isValid(alertId)) {
      throw new AppError("Invalid temperature alert ID", 400);
    }

    const alert = await TemperatureAlert.findById(alertId)
      .populate(
        "readingId",
        "temperatureCelsius condition recordedAt source"
      )
      .populate(
        "truckId",
        "truckNumber status currentLocation"
      )
      .populate(
        "shipmentId",
        "shipmentNumber customerName status cargoType"
      );

    if (!alert) {
      throw new AppError("Temperature alert not found", 404);
    }

    return alert;
  }

  // =========================================
  // ACKNOWLEDGE TEMPERATURE ALERT
  // =========================================
  async acknowledgeTemperatureAlert(
    alertId: string,
    input: AcknowledgeTemperatureAlertInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(alertId)) {
      throw new AppError("Invalid temperature alert ID", 400);
    }

    const alert = await TemperatureAlert.findOneAndUpdate(
      {
        _id: alertId,
        status: TemperatureAlertStatus.OPEN,
      },
      {
        $set: {
          status: TemperatureAlertStatus.ACKNOWLEDGED,
          acknowledgedBy: input.acknowledgedBy,
          acknowledgedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!alert) {
      const existingAlert = await TemperatureAlert.findById(alertId);

      if (!existingAlert) {
        throw new AppError("Temperature alert not found", 404);
      }

      throw new AppError(
        `Cannot acknowledge an alert with status ${existingAlert.status}`,
        400
      );
    }

    await alert.populate([
      {
        path: "truckId",
        select: "truckNumber status currentLocation",
      },
      {
        path: "shipmentId",
        select: "shipmentNumber customerName status cargoType",
      },
    ]);

    return alert;
  }

  // =========================================
  // RESOLVE TEMPERATURE ALERT
  // =========================================
  async resolveTemperatureAlert(
    alertId: string,
    input: ResolveTemperatureAlertInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(alertId)) {
      throw new AppError("Invalid temperature alert ID", 400);
    }

    const existingAlert = await TemperatureAlert.findById(alertId);

    if (!existingAlert) {
      throw new AppError("Temperature alert not found", 404);
    }

    // Only acknowledged alerts can be resolved
    if (
      existingAlert.status !== TemperatureAlertStatus.ACKNOWLEDGED
    ) {
      throw new AppError(
        "Only acknowledged temperature alerts can be resolved",
        400
      );
    }

    // Find the latest reading for this truck and shipment
    const latestReading = await TemperatureReading.findOne({
      truckId: existingAlert.truckId,
      shipmentId: existingAlert.shipmentId,
    }).sort({
      recordedAt: -1,
      createdAt: -1,
    });

    if (!latestReading) {
      throw new AppError(
        "No temperature readings found for this alert",
        404
      );
    }

    // Temperature must return within the allowed range
    if (
      latestReading.condition !== TemperatureCondition.NORMAL
    ) {
      throw new AppError(
        "Temperature is still outside the allowed range. A normal temperature reading is required before resolving this alert.",
        400
      );
    }

    // Update alert atomically
    const resolvedAlert = await TemperatureAlert.findOneAndUpdate(
      {
        _id: alertId,
        status: TemperatureAlertStatus.ACKNOWLEDGED,
      },
      {
        $set: {
          status: TemperatureAlertStatus.RESOLVED,
          resolvedBy: input.resolvedBy,
          resolvedAt: new Date(),
          resolutionNotes: input.resolutionNotes,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!resolvedAlert) {
      throw new AppError(
        "Temperature alert status changed. Please refresh and try again.",
        409
      );
    }

    await resolvedAlert.populate([
      {
        path: "truckId",
        select: "truckNumber status currentLocation",
      },
      {
        path: "shipmentId",
        select: "shipmentNumber customerName status cargoType",
      },
    ]);

    return resolvedAlert;
  }
}

export default new TemperatureAlertService();
