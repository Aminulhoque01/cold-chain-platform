
import { Document, Types } from "mongoose";

export enum RescuePlanStatus {
  PROPOSED = "PROPOSED",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  EXECUTED = "EXECUTED",
  FAILED = "FAILED",
  EXPIRED = "EXPIRED",
}

export interface IRescueAffectedTruck {
  truckId: Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}

export interface IRescueCompatibility {
  temperatureCompatible: boolean;
  routeCompatible: boolean;
  capacityAvailable: number;
}

export interface IRescueAssignment {
  truckId: Types.ObjectId;
  truckNumber: string;
  palletCount: number;
  score: number;
  compatibility: IRescueCompatibility;
  reasons: string[];
}

export interface IRescuePlan extends Document {
  emergencyId: Types.ObjectId;
  shipmentId: Types.ObjectId;

  status: RescuePlanStatus;

  affectedTrucks: IRescueAffectedTruck[];

  requiredPallets: number;
  allocatedPallets: number;
  unallocatedPallets: number;

  assignments: IRescueAssignment[];

  plannerVersion: string;

  generatedAt: Date;

  approvedBy?: string;
  approvedAt?: Date;

  rejectedBy?: string;
  rejectedAt?: Date;
  rejectionReason?: string;

  executedAt?: Date;
  executionNotes?: string;

  createdAt: Date;
  updatedAt: Date;
}