
import type {
  EmergencyReason,
  EmergencySeverity,
  EmergencyStatus,
} from "../redux/types/emergency.types";

// Emergency reason labels
export const emergencyReasonLabels: Record<
  EmergencyReason,
  string
> = {
  TRUCK_BREAKDOWN: "Truck Breakdown",
  TEMPERATURE_DEVIATION: "Temperature Deviation",
  ROUTE_BLOCKAGE: "Route Blockage",
  VEHICLE_ACCIDENT: "Vehicle Accident",
  POWER_FAILURE: "Power Failure",
  WEATHER_DISRUPTION: "Weather Disruption",
  OTHER: "Other",
};

// Severity labels
export const emergencySeverityLabels: Record<
  EmergencySeverity,
  string
> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  CRITICAL: "Critical",
};

// Status labels
export const emergencyStatusLabels: Record<
  EmergencyStatus,
  string
> = {
  REPORTED: "Reported",
  INVESTIGATING: "Investigating",
  ACTION_REQUIRED: "Action Required",
  RESOLVED: "Resolved",
  CANCELLED: "Cancelled",
};

// Severity colors
export const emergencySeverityStyles: Record<
  EmergencySeverity,
  string
> = {
  LOW: "bg-slate-100 text-slate-700 ring-slate-200",
  MEDIUM: "bg-blue-50 text-blue-700 ring-blue-200",
  HIGH: "bg-amber-50 text-amber-700 ring-amber-200",
  CRITICAL: "bg-red-50 text-red-700 ring-red-200",
};

// Status colors
export const emergencyStatusStyles: Record<
  EmergencyStatus,
  string
> = {
  REPORTED: "bg-blue-50 text-blue-700 ring-blue-200",
  INVESTIGATING: "bg-violet-50 text-violet-700 ring-violet-200",
  ACTION_REQUIRED: "bg-amber-50 text-amber-700 ring-amber-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-600 ring-slate-200",
};

// Format date and time
export const formatEmergencyDate = (
  date?: string | Date | null
): string => {
  if (!date) return "—";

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

// Format relative emergency age
export const getEmergencyAge = (
  date?: string | Date | null
): string => {
  if (!date) return "Unknown";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "Unknown";

  const difference = Math.max(
    0,
    Date.now() - timestamp
  );

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);

  return `${days}d ago`;
};

// Get readable API error
export const getEmergencyApiErrorMessage = (
  error: unknown
): string => {
  if (typeof error !== "object" || error === null) {
    return "Something went wrong. Please try again.";
  }

  if ("data" in error) {
    const response = error.data;

    if (typeof response === "object" && response !== null) {
      if (
        "message" in response &&
        typeof response.message === "string"
      ) {
        return response.message;
      }

      if (
        "errors" in response &&
        Array.isArray(response.errors)
      ) {
        return response.errors
          .map((item) => {
            if (
              typeof item === "object" &&
              item !== null &&
              "message" in item &&
              typeof item.message === "string"
            ) {
              return item.message;
            }

            return "";
          })
          .filter(Boolean)
          .join(", ");
      }
    }

    if (typeof response === "string" && response.trim()) {
      return response;
    }
  }

  if (
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
};

// Extract shipment ID from populated or unpopulated value
export const getEmergencyShipmentId = (
  shipmentId: string | { _id: string }
): string => {
  return typeof shipmentId === "string"
    ? shipmentId
    : shipmentId._id;
};

// Extract truck ID from populated or unpopulated value
export const getEmergencyTruckId = (
  truckId: string | { _id: string }
): string => {
  return typeof truckId === "string"
    ? truckId
    : truckId._id;
};

// Check whether emergency is still active
export const isActiveEmergency = (
  status: EmergencyStatus
): boolean => {
  return (
    status === "REPORTED" ||
    status === "INVESTIGATING" ||
    status === "ACTION_REQUIRED"
  );
};

// Check whether physical transfer can be confirmed
export const canConfirmPhysicalTransfer = (
  status: EmergencyStatus
): boolean => {
  return status === "ACTION_REQUIRED";
};
