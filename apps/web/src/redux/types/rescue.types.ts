
export type RescuePlanStatus =
  | "PROPOSED"
  | "APPROVED"
  | "REJECTED"
  | "EXECUTED"
  | "FAILED"
  | "EXPIRED";

export type EmergencyStatus =
  | "REPORTED"
  | "INVESTIGATING"
  | "ACTION_REQUIRED"
  | "RESOLVED"
  | "CANCELLED";

export type EmergencySeverity =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export type ShipmentStatus =
  | "PENDING"
  | "BOOKED"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "DISRUPTED"
  | "CANCELLED";

export type ShipmentPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "CRITICAL";

export type TruckStatus =
  | "AVAILABLE"
  | "IN_TRANSIT"
  | "MAINTENANCE"
  | "DISABLED";

// Populated emergency information
export interface RescueEmergencySummary {
  _id: string;
  reason: string;
  severity: EmergencySeverity;
  status: EmergencyStatus;
  description: string;
}

// Populated shipment information
export interface RescueShipmentSummary {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  status: ShipmentStatus;
  priority: ShipmentPriority;
}

// Populated truck information
export interface RescueTruckSummary {
  _id: string;
  truckNumber: string;
  status: TruckStatus;
  currentLocation?: {
    hubId: string;
    latitude?: number;
    longitude?: number;
  };
}

// Affected truck
export interface RescueAffectedTruck {
  truckId: string | RescueTruckSummary;
  truckNumber: string;
  palletCount: number;
}

// Truck compatibility
export interface RescueCompatibility {
  temperatureCompatible: boolean;
  routeCompatible: boolean;
  capacityAvailable: number;
}

// Replacement truck assignment
export interface RescueAssignment {
  truckId: string | RescueTruckSummary;
  truckNumber: string;
  palletCount: number;
  score: number;
  compatibility: RescueCompatibility;
  reasons: string[];
}

// Main Rescue Plan
export interface RescuePlan {
  _id: string;

  emergencyId: string | RescueEmergencySummary;
  shipmentId: string | RescueShipmentSummary;

  status: RescuePlanStatus;

  affectedTrucks: RescueAffectedTruck[];

  requiredPallets: number;
  allocatedPallets: number;
  unallocatedPallets: number;

  assignments: RescueAssignment[];

  plannerVersion: string;
  generatedAt: string;

  approvedBy?: string | null;
  approvedAt?: string | null;

  rejectedBy?: string | null;
  rejectedAt?: string | null;
  rejectionReason?: string | null;

  executedAt?: string | null;
  executionNotes?: string | null;

  createdAt: string;
  updatedAt: string;
}

// Generate rescue plan
export interface GenerateRescuePlanRequest {
  emergencyId: string;
}

// Approve rescue plan
export interface ApproveRescuePlanRequest {
  approvedBy: string;
}

// Reject rescue plan
export interface RejectRescuePlanRequest {
  rejectedBy: string;
  rejectionReason: string;
}

// Execute rescue plan
export interface ExecuteRescuePlanRequest {
  executedBy: string;
}

// Rescue execution result
export interface RescueExecutionResult {
  rescuePlan: RescuePlan;

  shipment: {
    _id: string;
    shipmentNumber: string;
    status: ShipmentStatus;
    [key: string]: unknown;
  };

  emergency: {
    id: string;
    status: EmergencyStatus;
  };

  message: string;
}

// Pagination and filtering
export interface GetRescuePlansParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: RescuePlanStatus;
}

// Pagination information
export interface RescuePlanPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Paginated Rescue Plan list
export interface RescuePlanListResult {
  rescuePlans: RescuePlan[];
  pagination: RescuePlanPagination;
}

// Standard API response
export interface RescueApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Paginated API response
export interface PaginatedRescueApiResponse {
  success: boolean;
  message: string;
  data: RescuePlan[];
  pagination: RescuePlanPagination;
}
