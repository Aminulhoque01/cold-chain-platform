
import type {
  ShipmentStatus,
  ShipmentPriority,
} from "./shipment.types";

import type {
  EmergencyReason,
  EmergencySeverity,
  EmergencyStatus,
} from "./emergency.types";

import type {
  TemperatureCondition,
  TemperatureAlertStatus,
} from "./temperature.types";

import type { AuditAction } from "./auditLog.types";

// =========================================
// SHIPMENT STATISTICS
// =========================================

export interface DashboardShipmentStats {
  total: number;
  pending: number;
  booked: number;
  inTransit: number;
  disrupted: number;
  delivered: number;
  cancelled: number;
}

// =========================================
// TRUCK STATISTICS
// =========================================

export interface DashboardTruckStats {
  total: number;
  available: number;
  inTransit: number;
  maintenance: number;
  disabled: number;
}

// =========================================
// EMERGENCY STATISTICS
// =========================================

export interface DashboardEmergencyStats {
  total: number;
  active: number;
  critical: number;
  actionRequired: number;
  reported: number;
  investigating: number;
}

// =========================================
// RESCUE PLAN STATISTICS
// =========================================

export interface DashboardRescuePlanStats {
  total: number;
  active: number;
  proposed: number;
  approved: number;
  executed: number;
  rejected: number;
  byStatus: Record<string, number>;
}

// =========================================
// TEMPERATURE ALERT STATISTICS
// =========================================

export interface DashboardTemperatureAlertStats {
  total: number;
  open: number;
  acknowledged: number;
  resolved: number;
}

// =========================================
// DASHBOARD SUMMARY
// =========================================

export interface DashboardSummary {
  shipments: DashboardShipmentStats;
  trucks: DashboardTruckStats;
  emergencies: DashboardEmergencyStats;
  rescuePlans: DashboardRescuePlanStats;
  temperatureAlerts: DashboardTemperatureAlertStats;
}

// =========================================
// POPULATED RESOURCE SUMMARIES
// =========================================

export interface DashboardShipmentReference {
  _id: string;
  shipmentNumber: string;
  customerName: string;
}

export interface DashboardEmergencyReference {
  _id: string;
  reason: EmergencyReason;
  severity: EmergencySeverity;
  status: EmergencyStatus;
}

export interface DashboardTruckReference {
  _id: string;
  truckNumber: string;
}

// =========================================
// RECENT SHIPMENT
// =========================================

export interface DashboardRecentShipment {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  cargoType: string;
  palletCount: number;
  allocatedPallets: number;
  priority: ShipmentPriority;
  status: ShipmentStatus;
  originHubId: string;
  destinationHubId: string;
  createdAt: string;
}

// =========================================
// RECENT EMERGENCY
// =========================================

export interface DashboardRecentEmergency {
  _id: string;
  shipmentId: string | DashboardShipmentReference;
  reason: EmergencyReason;
  severity: EmergencySeverity;
  status: EmergencyStatus;
  description: string;
  reportedBy: string;

  affectedTrucks: {
    truckId: string;
    truckNumber: string;
    palletCount: number;
  }[];

  createdAt: string;
}

// =========================================
// RECENT RESCUE PLAN
// =========================================

export interface DashboardRecentRescuePlan {
  _id: string;

  emergencyId: string | DashboardEmergencyReference;

  shipmentId: string | DashboardShipmentReference;

  status: string;

  requiredPallets: number;
  allocatedPallets: number;
  unallocatedPallets: number;

  assignments: {
    truckId: string;
    truckNumber: string;
    palletCount: number;
    score: number;
    reasons: string[];
  }[];

  plannerVersion: string;

  generatedAt: string;

  approvedBy?: string | null;
  approvedAt?: string | null;

  executedAt?: string | null;

  createdAt: string;
}

// =========================================
// RECENT TEMPERATURE ALERT
// =========================================

export interface DashboardRecentTemperatureAlert {
  _id: string;

  truckId: string | DashboardTruckReference;

  shipmentId: string | DashboardShipmentReference;

  condition: TemperatureCondition;

  temperatureCelsius: number;
  minAllowedCelsius: number;
  maxAllowedCelsius: number;
  deviationCelsius: number;

  message: string;

  status: TemperatureAlertStatus;

  triggeredAt: string;
}

// =========================================
// RECENT AUDIT ACTIVITY
// =========================================

export interface DashboardRecentActivity {
  _id: string;
  action: AuditAction;
  resourceType: string;
  resourceId: string;
  actor: string;
  description: string;
  metadata: Record<string, unknown>;
  createdAt: string;
}

// =========================================
// RECENT DASHBOARD DATA
// =========================================

export interface DashboardRecentData {
  shipments: DashboardRecentShipment[];
  emergencies: DashboardRecentEmergency[];
  rescuePlans: DashboardRecentRescuePlan[];
  temperatureAlerts: DashboardRecentTemperatureAlert[];
  activities: DashboardRecentActivity[];
}

// =========================================
// DASHBOARD RESULT
// =========================================

export interface DashboardResult {
  summary: DashboardSummary;
  recent: DashboardRecentData;
  generatedAt: string;
}

// =========================================
// API RESPONSE
// =========================================

export interface DashboardApiResponse {
  success: boolean;
  message: string;
  data: DashboardResult;
}
