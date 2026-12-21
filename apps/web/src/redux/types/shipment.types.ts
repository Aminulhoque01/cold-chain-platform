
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

export interface TemperatureRange {
  minCelsius: number;
  maxCelsius: number;
}

export interface ShipmentAllocation {
  truckId: string;
  truckNumber: string;
  palletCount: number;
}

export interface Shipment {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  cargoType: string;

  palletCount: number;
  allocatedPallets: number;

  requiredTemperatureRange: TemperatureRange;

  originHubId: string;
  destinationHubId: string;

  priority: ShipmentPriority;
  status: ShipmentStatus;

  allocations: ShipmentAllocation[];

  createdAt?: string;
  updatedAt?: string;
}

// =========================================
// TRUCK TYPES
// =========================================

export type TruckStatus =
  | "AVAILABLE"
  | "IN_TRANSIT"
  | "MAINTENANCE"
  | "DISABLED";

export interface CompatibleTruck {
  _id: string;
  truckNumber: string;

  totalCapacity: number;
  availableCapacity: number;
  reservedCapacity: number;

  temperatureRange: TemperatureRange;
  currentTemperature: number;

  status: TruckStatus;
  isActive: boolean;

  currentLocation: {
    hubId: string;
  };

  routeHubIds: string[];
}

// =========================================
// REQUEST TYPES
// =========================================

export interface CreateShipmentRequest {
  shipmentNumber: string;
  customerName: string;
  cargoType: string;

  palletCount: number;

  requiredTemperatureRange: TemperatureRange;

  originHubId: string;
  destinationHubId: string;

  priority?: ShipmentPriority;
}

export interface CancelShipmentRequest {
  shipmentId: string;
  cancelledBy: string;
  reason: string;
}

export interface DeliverShipmentRequest {
  shipmentId: string;
  deliveredBy: string;
  deliveryReference: string;
  notes?: string;
}

// =========================================
// SHIPMENT LIST FILTER PARAMETERS
// =========================================

export interface GetShipmentsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ShipmentStatus;
  priority?: ShipmentPriority;
}

// =========================================
// PAGINATION
// =========================================

export interface ShipmentPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// =========================================
// PAGINATED SHIPMENT RESULT
// =========================================

export interface ShipmentListResult {
  shipments: Shipment[];
  pagination: ShipmentPagination;
}

// =========================================
// PAGINATED API RESPONSE
// =========================================

export interface PaginatedShipmentApiResponse {
  success: boolean;
  message: string;
  data: Shipment[];
  pagination: ShipmentPagination;
}

// =========================================
// LIFECYCLE TYPES
// =========================================

export interface ShipmentLifecycleResult {
  shipment: Shipment;

  releasedReservations: {
    truckId: string;
    truckNumber: string;
    palletCount: number;
  }[];

  message: string;
}

// =========================================
// STANDARD API RESPONSE
// =========================================

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
