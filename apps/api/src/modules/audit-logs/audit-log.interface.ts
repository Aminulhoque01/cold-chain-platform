
import { Document, Types } from "mongoose";

export enum AuditAction {
  SHIPMENT_CREATED = "SHIPMENT_CREATED",
  SHIPMENT_ALLOCATED = "SHIPMENT_ALLOCATED",
  SHIPMENT_DISRUPTED = "SHIPMENT_DISRUPTED",
  SHIPMENT_REASSIGNED = "SHIPMENT_REASSIGNED",
  SHIPMENT_CANCELLED = "SHIPMENT_CANCELLED",
  SHIPMENT_DELIVERED = "SHIPMENT_DELIVERED",

  TRUCK_CREATED = "TRUCK_CREATED",
  TRUCK_UPDATED = "TRUCK_UPDATED",
  TRUCK_CAPACITY_RESERVED = "TRUCK_CAPACITY_RESERVED",
  TRUCK_CAPACITY_RELEASED = "TRUCK_CAPACITY_RELEASED",

  DISPATCHER_OVERRIDE = "DISPATCHER_OVERRIDE",
}

export interface IAuditLog extends Document {
  action: AuditAction;

  resourceType: string;
  resourceId: Types.ObjectId;

  actor: string;

  description: string;

  metadata?: Record<string, unknown>;

  createdAt: Date;
  updatedAt: Date;
}
