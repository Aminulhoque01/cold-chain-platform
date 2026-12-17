
import { Document, Types } from "mongoose";

export enum ShipmentStatus {
  PENDING = "PENDING",
  BOOKED = "BOOKED",
  IN_TRANSIT = "IN_TRANSIT",
  DELIVERED = "DELIVERED",
  DISRUPTED = "DISRUPTED",
  CANCELLED = "CANCELLED",
}

export enum ShipmentPriority {
  LOW = "LOW",
  NORMAL = "NORMAL",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

export interface IShipmentTemperatureRange {
  minCelsius: number;
  maxCelsius: number;
}

export interface IShipmentAllocation {
  truckId: Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}

export interface IShipment extends Document {
  shipmentNumber: string;
  customerName: string;
  cargoType: string;

  palletCount: number;
  allocatedPallets: number;

  requiredTemperatureRange: IShipmentTemperatureRange;

  originHubId: string;
  destinationHubId: string;

  priority: ShipmentPriority;
  status: ShipmentStatus;

  allocations: IShipmentAllocation[];
}
