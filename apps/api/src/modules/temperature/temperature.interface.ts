import { Document, Types } from "mongoose";

// Temperature reading source
export enum TemperatureReadingSource {
  SIMULATED = "SIMULATED",
  SENSOR = "SENSOR",
  MANUAL = "MANUAL",
}

// Temperature condition
export enum TemperatureCondition {
  NORMAL = "NORMAL",
  BELOW_RANGE = "BELOW_RANGE",
  ABOVE_RANGE = "ABOVE_RANGE",
}

// Temperature reading interface
export interface ITemperatureReading extends Document {
  truckId: Types.ObjectId;
  shipmentId: Types.ObjectId;

  temperatureCelsius: number;

  // Snapshot of shipment's required temperature range
  minAllowedCelsius: number;
  maxAllowedCelsius: number;

  condition: TemperatureCondition;

  source: TemperatureReadingSource;

  sensorId?: string;

  recordedAt: Date;

  createdAt: Date;
  updatedAt: Date;
}