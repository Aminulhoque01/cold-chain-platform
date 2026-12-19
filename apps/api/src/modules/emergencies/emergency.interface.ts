
import { Document, Types } from "mongoose";

export enum EmergencyReason {
  TRUCK_BREAKDOWN = "TRUCK_BREAKDOWN",
  TEMPERATURE_DEVIATION = "TEMPERATURE_DEVIATION",
  ROUTE_BLOCKAGE = "ROUTE_BLOCKAGE",
  VEHICLE_ACCIDENT = "VEHICLE_ACCIDENT",
  POWER_FAILURE = "POWER_FAILURE",
  WEATHER_DISRUPTION = "WEATHER_DISRUPTION",
  OTHER = "OTHER",
}

export enum EmergencySeverity {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

export enum EmergencyStatus {
  REPORTED = "REPORTED",
  INVESTIGATING = "INVESTIGATING",
  ACTION_REQUIRED = "ACTION_REQUIRED",
  RESOLVED = "RESOLVED",
  CANCELLED = "CANCELLED",
}

export interface IEmergencyAffectedTruck {
  truckId: Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}

export interface IEmergency extends Document {
  shipmentId: Types.ObjectId;

  affectedTrucks: IEmergencyAffectedTruck[];

  reason: EmergencyReason;
  severity: EmergencySeverity;
  status: EmergencyStatus;
  description: string;
  reportedBy: string;

  resolvedAt?: Date | null;
  resolutionNotes?: string | null;

  physicalTransferConfirmedAt?: Date | null;
  physicalTransferConfirmedBy?: string | null;
  physicalTransferReference?: string | null;
  physicalTransferNotes?: string | null;

  createdAt: Date;
  updatedAt: Date;
}

