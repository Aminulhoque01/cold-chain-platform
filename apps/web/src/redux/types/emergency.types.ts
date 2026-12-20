
export type EmergencyReason =
  | "TRUCK_BREAKDOWN"
  | "TEMPERATURE_DEVIATION"
  | "ROUTE_BLOCKAGE"
  | "VEHICLE_ACCIDENT"
  | "POWER_FAILURE"
  | "WEATHER_DISRUPTION"
  | "OTHER";

export type EmergencySeverity =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type EmergencyStatus =
  | "REPORTED"
  | "INVESTIGATING"
  | "ACTION_REQUIRED"
  | "RESOLVED"
  | "CANCELLED";

export type ShipmentPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "CRITICAL";

export type ShipmentStatus =
  | "PENDING"
  | "BOOKED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "DISRUPTED"
  | "CANCELLED";

export type TruckStatus =
  | "AVAILABLE"
  | "IN_TRANSIT"
  | "MAINTENANCE"
  | "DISABLED";

// Populated shipment information
export interface EmergencyShipmentSummary {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  status: ShipmentStatus;
  priority: ShipmentPriority;
}

// Populated truck information
export interface EmergencyTruckSummary {
  _id: string;
  truckNumber: string;
  status: TruckStatus;
  currentLocation?: {
    hubId: string;
    latitude?: number;
    longitude?: number;
  };
}

// Affected truck information
export interface EmergencyAffectedTruck {
  truckId: string | EmergencyTruckSummary;
  truckNumber: string;
  palletCount: number;
}

// Main emergency interface
export interface Emergency {
  _id: string;
  shipmentId: string | EmergencyShipmentSummary;
  affectedTrucks: EmergencyAffectedTruck[];

  reason: EmergencyReason;
  severity: EmergencySeverity;
  status: EmergencyStatus;

  description: string;
  reportedBy: string;

  resolvedAt?: string | null;
  resolutionNotes?: string | null;

  physicalTransferConfirmedAt?: string | null;
  physicalTransferConfirmedBy?: string | null;
  physicalTransferReference?: string | null;
  physicalTransferNotes?: string | null;

  createdAt: string;
  updatedAt: string;
}

// Create emergency request
export interface CreateEmergencyRequest {
  shipmentId: string;

  affectedTrucks: {
    truckId: string;
    palletCount: number;
  }[];

  reason: EmergencyReason;
  severity: EmergencySeverity;
  description: string;
  reportedBy?: string;
}

// Update emergency request
export interface UpdateEmergencyRequest {
  severity?: EmergencySeverity;
  status?: EmergencyStatus;
  description?: string;
  resolutionNotes?: string;
}

// Physical transfer confirmation request
export interface ConfirmPhysicalTransferRequest {
  confirmedBy: string;
  transferReference: string;
  notes: string;
}

// Physical transfer response
export interface PhysicalTransferResult {
  emergency: Emergency;
  shipment: {
    _id: string;
    shipmentNumber: string;
    status: ShipmentStatus;
    [key: string]: unknown;
  };
  message: string;
}

// Triage emergency
export interface TriageEmergency extends Emergency {
  triageScore: number;
  triageRank: number;
}

// Pagination and filtering parameters
export interface GetEmergenciesParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: EmergencyStatus;
  severity?: EmergencySeverity;
}

// Pagination information
export interface EmergencyPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Paginated emergency list
export interface EmergencyListResult {
  emergencies: Emergency[];
  pagination: EmergencyPagination;
}

// Standard API response
export interface EmergencyApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Paginated API response
export interface PaginatedEmergencyApiResponse {
  success: boolean;
  message: string;
  data: Emergency[];
  pagination: EmergencyPagination;
}

// Triage API response
export interface TriageApiResponse {
  success: boolean;
  message: string;
  data: TriageEmergency[];
  pagination: {
    total: number;
  };
}
