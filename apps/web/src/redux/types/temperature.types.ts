
export type TemperatureCondition =
  | "NORMAL"
  | "BELOW_RANGE"
  | "ABOVE_RANGE";

export type TemperatureReadingSource =
  | "SIMULATED"
  | "SENSOR"
  | "MANUAL";

export type TemperatureAlertStatus =
  | "OPEN"
  | "ACKNOWLEDGED"
  | "RESOLVED";

// =========================================
// POPULATED TRUCK SUMMARY
// =========================================

export interface TemperatureTruckSummary {
  _id: string;
  truckNumber: string;
  status: string;

  currentLocation?: {
    hubId: string;
    latitude?: number;
    longitude?: number;
  };
}

// =========================================
// POPULATED SHIPMENT SUMMARY
// =========================================

export interface TemperatureShipmentSummary {
  _id: string;
  shipmentNumber: string;
  customerName: string;
  cargoType: string;
  status: string;
}

// =========================================
// POPULATED READING SUMMARY
// =========================================

export interface TemperatureReadingSummary {
  _id: string;
  temperatureCelsius: number;
  condition: TemperatureCondition;
  source: TemperatureReadingSource;
  recordedAt: string;
}

// =========================================
// TEMPERATURE READING
// =========================================

export interface TemperatureReading {
  _id: string;

  truckId: string | TemperatureTruckSummary;

  shipmentId: string | TemperatureShipmentSummary;

  temperatureCelsius: number;

  minAllowedCelsius: number;
  maxAllowedCelsius: number;

  condition: TemperatureCondition;

  source: TemperatureReadingSource;

  sensorId?: string;

  recordedAt: string;

  createdAt: string;
  updatedAt: string;
}

// =========================================
// TEMPERATURE ALERT
// =========================================

export interface TemperatureAlert {
  _id: string;

  readingId: string | TemperatureReadingSummary;

  truckId: string | TemperatureTruckSummary;

  shipmentId: string | TemperatureShipmentSummary;

  condition: TemperatureCondition;

  temperatureCelsius: number;

  minAllowedCelsius: number;
  maxAllowedCelsius: number;

  deviationCelsius: number;

  message: string;

  status: TemperatureAlertStatus;

  triggeredAt: string;

  acknowledgedBy?: string;
  acknowledgedAt?: string;

  resolvedBy?: string;
  resolvedAt?: string;

  resolutionNotes?: string;

  createdAt: string;
  updatedAt: string;
}

// =========================================
// CREATE TEMPERATURE READING REQUEST
// =========================================

export interface CreateTemperatureReadingRequest {
  truckId: string;
  shipmentId: string;

  temperatureCelsius: number;

  source?: TemperatureReadingSource;

  sensorId?: string;

  recordedAt?: string;
}

// =========================================
// ACKNOWLEDGE ALERT REQUEST
// =========================================

export interface AcknowledgeTemperatureAlertRequest {
  acknowledgedBy: string;
}

// =========================================
// RESOLVE ALERT REQUEST
// =========================================

export interface ResolveTemperatureAlertRequest {
  resolvedBy: string;
  resolutionNotes: string;
}

// =========================================
// QUERY PARAMETERS
// =========================================

export interface GetTemperatureReadingsParams {
  page?: number;
  limit?: number;

  truckId?: string;
  shipmentId?: string;

  condition?: TemperatureCondition;

  source?: TemperatureReadingSource;

  startDate?: string;
  endDate?: string;
}

export interface GetTemperatureAlertsParams {
  page?: number;
  limit?: number;

  truckId?: string;
  shipmentId?: string;

  condition?: "BELOW_RANGE" | "ABOVE_RANGE";

  status?: TemperatureAlertStatus;

  startDate?: string;
  endDate?: string;
}

// =========================================
// PAGINATION
// =========================================

export interface TemperaturePagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// =========================================
// READING LIST RESULT
// =========================================

export interface TemperatureReadingListResult {
  readings: TemperatureReading[];
  pagination: TemperaturePagination;
}

// =========================================
// ALERT LIST RESULT
// =========================================

export interface TemperatureAlertListResult {
  alerts: TemperatureAlert[];
  pagination: TemperaturePagination;
}

// =========================================
// EMERGENCY SUMMARY
// =========================================

export interface TemperatureEmergencySummary {
  _id: string;
  shipmentId: string;
  reason: string;
  severity: string;
  status: string;
  description: string;
  reportedBy: string;
  createdAt: string;
}

// =========================================
// CREATE READING RESULT
// =========================================

export interface CreateTemperatureReadingResult {
  reading: TemperatureReading;

  alert: TemperatureAlert | null;

  emergency: TemperatureEmergencySummary | null;

  emergencyCreated: boolean;

  message: string;

  temperatureStatus: TemperatureCondition;
}

// =========================================
// API RESPONSE TYPES
// =========================================

export interface TemperatureApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PaginatedTemperatureApiResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  pagination: TemperaturePagination;
}
