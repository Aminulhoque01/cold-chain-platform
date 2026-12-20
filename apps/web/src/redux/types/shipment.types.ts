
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

export interface ShipmentLifecycleResult {
  shipment: Shipment;

  releasedReservations: {
    truckId: string;
    truckNumber: string;
    palletCount: number;
  }[];

  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
