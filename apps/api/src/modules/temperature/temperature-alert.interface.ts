import { Document, Types } from "mongoose";

import { TemperatureCondition } from "./temperature.interface";

// Temperature alert status
export enum TemperatureAlertStatus {
  OPEN = "OPEN",
  ACKNOWLEDGED = "ACKNOWLEDGED",
  RESOLVED = "RESOLVED",
}

// Temperature alert interface
export interface ITemperatureAlert extends Document {
  readingId: Types.ObjectId;

  truckId: Types.ObjectId;
  shipmentId: Types.ObjectId;

  condition: TemperatureCondition;

  temperatureCelsius: number;

  minAllowedCelsius: number;
  maxAllowedCelsius: number;

  deviationCelsius: number;

  message: string;

  status: TemperatureAlertStatus;

  triggeredAt: Date;

  acknowledgedBy?: string;
  acknowledgedAt?: Date;

  resolvedBy?: string;
  resolvedAt?: Date;
  resolutionNotes?: string;

  createdAt: Date;
  updatedAt: Date;
}