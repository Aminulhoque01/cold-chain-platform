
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

// Affected truck allocation details
export interface IEmergencyAffectedTruck {
  truckId: Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}

export interface IEmergency extends Document {
  shipmentId: Types.ObjectId;

  // One emergency can affect multiple trucks
  affectedTrucks: IEmergencyAffectedTruck[];

  reason: EmergencyReason;
  severity: EmergencySeverity;
  status: EmergencyStatus;
  description: string;
  reportedBy: string;

  resolvedAt?: Date;
  resolutionNotes?: string;

  createdAt: Date;
  updatedAt: Date;
}
