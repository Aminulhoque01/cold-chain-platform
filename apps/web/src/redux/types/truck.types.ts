
export type TruckStatus =
  | "AVAILABLE"
  | "IN_TRANSIT"
  | "MAINTENANCE"
  | "DISABLED";

export interface TemperatureRange {
  minCelsius: number;
  maxCelsius: number;
}

export interface TruckLocation {
  hubId: string;
  latitude?: number;
  longitude?: number;
}

export interface Truck {
  _id: string;
  truckNumber: string;

  totalCapacity: number;
  availableCapacity: number;
  reservedCapacity: number;

  temperatureRange: TemperatureRange;
  currentTemperature: number;

  status: TruckStatus;

  currentLocation: TruckLocation;
  routeHubIds: string[];

  isActive: boolean;

  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTruckRequest {
  truckNumber: string;

  totalCapacity: number;
  availableCapacity: number;
  reservedCapacity?: number;

  temperatureRange: TemperatureRange;
  currentTemperature: number;

  status?: TruckStatus;

  currentLocation: TruckLocation;
  routeHubIds?: string[];

  isActive?: boolean;
}

export interface UpdateTruckRequest {
  truckNumber?: string;

  temperatureRange?: TemperatureRange;
  currentTemperature?: number;

  status?: TruckStatus;

  currentLocation?: TruckLocation;
  routeHubIds?: string[];

  isActive?: boolean;
}

export interface GetTrucksParams {
  page?: number;
  limit?: number;
  status?: TruckStatus;
  hubId?: string;
  search?: string;
}

export interface TruckPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TruckListResult {
  trucks: Truck[];
  pagination: TruckPagination;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedTruckResponse {
  success: boolean;
  message: string;
  data: Truck[];
  pagination: TruckPagination;
}

export interface DeleteTruckResponse {
  success: boolean;
  message: string;
}
