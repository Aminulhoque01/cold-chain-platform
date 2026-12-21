
import type {
  TemperatureCondition,
  TemperatureReadingSource,
  TemperatureAlertStatus,
  TemperatureAlert,
} from "../redux/types/temperature.types";

// =========================================
// TEMPERATURE CONDITION LABELS
// =========================================

export const temperatureConditionLabels: Record<
  TemperatureCondition,
  string
> = {
  NORMAL: "Normal",
  BELOW_RANGE: "Below Range",
  ABOVE_RANGE: "Above Range",
};

// =========================================
// TEMPERATURE CONDITION STYLES
// =========================================

export const temperatureConditionStyles: Record<
  TemperatureCondition,
  string
> = {
  NORMAL:
    "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",

  BELOW_RANGE:
    "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200",

  ABOVE_RANGE:
    "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
};

// =========================================
// TEMPERATURE ALERT STATUS LABELS
// =========================================

export const temperatureAlertStatusLabels: Record<
  TemperatureAlertStatus,
  string
> = {
  OPEN: "Open",
  ACKNOWLEDGED: "Acknowledged",
  RESOLVED: "Resolved",
};

// =========================================
// TEMPERATURE ALERT STATUS STYLES
// =========================================

export const temperatureAlertStatusStyles: Record<
  TemperatureAlertStatus,
  string
> = {
  OPEN:
    "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",

  ACKNOWLEDGED:
    "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",

  RESOLVED:
    "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
};

// =========================================
// TEMPERATURE SOURCE LABELS
// =========================================

export const temperatureSourceLabels: Record<
  TemperatureReadingSource,
  string
> = {
  SIMULATED: "Simulated",
  SENSOR: "Physical Sensor",
  MANUAL: "Manual",
};

// =========================================
// FORMAT TEMPERATURE
// =========================================

export const formatTemperature = (
  temperature: number,
  fractionDigits = 1
): string => {
  if (!Number.isFinite(temperature)) {
    return "N/A";
  }

  return `${temperature.toFixed(fractionDigits)}°C`;
};

// =========================================
// FORMAT TEMPERATURE RANGE
// =========================================

export const formatTemperatureRange = (
  minCelsius: number,
  maxCelsius: number
): string => {
  if (
    !Number.isFinite(minCelsius) ||
    !Number.isFinite(maxCelsius) ||
    minCelsius > maxCelsius
  ) {
    return "N/A";
  }

  return `${formatTemperature(minCelsius)} to ${formatTemperature(
    maxCelsius
  )}`;
};

// Compatibility helper used by TemperaturePage
export const getTemperatureRangeLabel = (
  minCelsius: number,
  maxCelsius: number
): string => {
  return formatTemperatureRange(minCelsius, maxCelsius);
};

// =========================================
// FORMAT DEVIATION
// =========================================

export const formatTemperatureDeviation = (
  deviation: number
): string => {
  if (!Number.isFinite(deviation)) {
    return "N/A";
  }

  return `${deviation.toFixed(2)}°C`;
};

// =========================================
// GET TEMPERATURE CONDITION LABEL
// =========================================

export const getTemperatureConditionLabel = (
  condition: TemperatureCondition
): string => {
  return temperatureConditionLabels[condition] ?? condition;
};

// =========================================
// GET TEMPERATURE CONDITION STYLE
// =========================================

export const getTemperatureConditionStyle = (
  condition: TemperatureCondition
): string => {
  return (
    temperatureConditionStyles[condition] ??
    "bg-gray-100 text-gray-600"
  );
};

// Compatibility alias: plural name
export const getTemperatureConditionStyles = (
  condition: TemperatureCondition
): string => {
  return getTemperatureConditionStyle(condition);
};

// =========================================
// GET ALERT STATUS LABEL
// =========================================

export const getTemperatureAlertStatusLabel = (
  status: TemperatureAlertStatus
): string => {
  return temperatureAlertStatusLabels[status] ?? status;
};

// =========================================
// GET ALERT STATUS STYLE
// =========================================

export const getTemperatureAlertStatusStyle = (
  status: TemperatureAlertStatus
): string => {
  return (
    temperatureAlertStatusStyles[status] ??
    "bg-gray-100 text-gray-600"
  );
};

// Compatibility alias: plural name
export const getTemperatureAlertStatusStyles = (
  status: TemperatureAlertStatus
): string => {
  return getTemperatureAlertStatusStyle(status);
};

// =========================================
// GET TEMPERATURE SOURCE LABEL
// =========================================

export const getTemperatureSourceLabel = (
  source: TemperatureReadingSource
): string => {
  return temperatureSourceLabels[source] ?? source;
};

// =========================================
// FORMAT DATE
// =========================================

export const formatTemperatureDate = (
  date?: string | Date | null
): string => {
  if (!date) {
    return "N/A";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(parsedDate);
};

// =========================================
// FORMAT DATE ONLY
// =========================================

export const formatTemperatureDateOnly = (
  date?: string | Date | null
): string => {
  if (!date) {
    return "N/A";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
};

// =========================================
// GET READING AGE
// =========================================

export const getTemperatureReadingAge = (
  date?: string | Date | null
): string => {
  if (!date) {
    return "Unknown";
  }

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) {
    return "Unknown";
  }

  const difference = Date.now() - timestamp;

  if (difference < 0) {
    return "In the future";
  }

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days} day${days === 1 ? "" : "s"} ago`;
};

// =========================================
// GET TRUCK REFERENCE
// =========================================

export const getTemperatureTruckNumber = (
  truck:
    | string
    | { _id: string; truckNumber: string }
    | null
    | undefined
): string => {
  if (!truck) {
    return "Unknown truck";
  }

  if (typeof truck === "string") {
    return truck;
  }

  return truck.truckNumber || truck._id;
};

// =========================================
// GET SHIPMENT REFERENCE
// =========================================

export const getTemperatureShipmentNumber = (
  shipment:
    | string
    | { _id: string; shipmentNumber: string }
    | null
    | undefined
): string => {
  if (!shipment) {
    return "Unknown shipment";
  }

  if (typeof shipment === "string") {
    return shipment;
  }

  return shipment.shipmentNumber || shipment._id;
};

// =========================================
// GET TEMPERATURE ALERT DEVIATION MESSAGE
// =========================================

export const getTemperatureAlertDeviationMessage = (
  alert: TemperatureAlert
): string => {
  if (alert.condition === "BELOW_RANGE") {
    return `Temperature is ${formatTemperatureDeviation(
      alert.deviationCelsius
    )} below the allowed minimum.`;
  }

  if (alert.condition === "ABOVE_RANGE") {
    return `Temperature is ${formatTemperatureDeviation(
      alert.deviationCelsius
    )} above the allowed maximum.`;
  }

  return "No temperature deviation.";
};

// =========================================
// CHECK IF ALERT CAN BE ACKNOWLEDGED
// =========================================

export const canAcknowledgeTemperatureAlert = (
  status: TemperatureAlertStatus
): boolean => {
  return status === "OPEN";
};

// =========================================
// CHECK IF ALERT CAN BE RESOLVED
// =========================================

export const canResolveTemperatureAlert = (
  status: TemperatureAlertStatus
): boolean => {
  return status === "ACKNOWLEDGED";
};

// =========================================
// CALCULATE TEMPERATURE DEVIATION
// =========================================

export const calculateTemperatureDeviation = (
  temperature: number,
  minAllowed: number,
  maxAllowed: number
): {
  condition: TemperatureCondition;
  deviation: number;
} => {
  if (
    !Number.isFinite(temperature) ||
    !Number.isFinite(minAllowed) ||
    !Number.isFinite(maxAllowed) ||
    minAllowed > maxAllowed
  ) {
    throw new Error("Invalid temperature or allowed temperature range.");
  }

  if (temperature < minAllowed) {
    return {
      condition: "BELOW_RANGE",
      deviation: minAllowed - temperature,
    };
  }

  if (temperature > maxAllowed) {
    return {
      condition: "ABOVE_RANGE",
      deviation: temperature - maxAllowed,
    };
  }

  return {
    condition: "NORMAL",
    deviation: 0,
  };
};

// =========================================
// CHECK TEMPERATURE RANGE
// =========================================

export const isTemperatureWithinRange = (
  temperature: number,
  minAllowed: number,
  maxAllowed: number
): boolean => {
  if (
    !Number.isFinite(temperature) ||
    !Number.isFinite(minAllowed) ||
    !Number.isFinite(maxAllowed) ||
    minAllowed > maxAllowed
  ) {
    return false;
  }

  return (
    temperature >= minAllowed &&
    temperature <= maxAllowed
  );
};

// =========================================
// GET API ERROR MESSAGE
// =========================================

export const getTemperatureApiErrorMessage = (
  error: unknown
): string => {
  if (!error || typeof error !== "object") {
    return "Something went wrong. Please try again.";
  }

  const apiError = error as {
    status?: number | string;
    data?: {
      message?: string;
      errors?: unknown;
    };
    error?: string;
  };

  if (apiError.data?.message) {
    return apiError.data.message;
  }

  if (apiError.error) {
    return apiError.error;
  }

  if (apiError.status === "FETCH_ERROR") {
    return "Unable to connect to the server. Please check your connection.";
  }

  if (apiError.status === "TIMEOUT_ERROR") {
    return "The request timed out. Please try again.";
  }

  if (apiError.status === 404) {
    return "Requested temperature resource was not found.";
  }

  if (apiError.status === 400) {
    return "Invalid temperature request. Please check your input.";
  }

  if (apiError.status === 500) {
    return "Internal server error. Please try again later.";
  }

  return "Something went wrong. Please try again.";
};
