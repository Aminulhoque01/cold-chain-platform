import type { RescuePlan, RescuePlanStatus } from "./rescue.types";

 

// Rescue status labels
export const rescueStatusLabels: Record<
  RescuePlanStatus,
  string
> = {
  PROPOSED: "Proposed",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  EXECUTED: "Executed",
  FAILED: "Failed",
  EXPIRED: "Expired",
};

// Rescue status colors
export const rescueStatusStyles: Record<
  RescuePlanStatus,
  string
> = {
  PROPOSED:
    "bg-blue-50 text-blue-700 ring-blue-200",

  APPROVED:
    "bg-emerald-50 text-emerald-700 ring-emerald-200",

  REJECTED:
    "bg-red-50 text-red-700 ring-red-200",

  EXECUTED:
    "bg-violet-50 text-violet-700 ring-violet-200",

  FAILED:
    "bg-rose-50 text-rose-700 ring-rose-200",

  EXPIRED:
    "bg-slate-100 text-slate-600 ring-slate-200",
};

// Format date and time
export const formatRescueDate = (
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

// Calculate relative plan age
export const getRescuePlanAge = (
  date?: string | Date | null
): string => {
  if (!date) return "Unknown";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) {
    return "Unknown";
  }

  const difference = Math.max(
    0,
    Date.now() - timestamp
  );

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) return "Just now";

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days}d ago`;
};

// Get allocation percentage
export const getRescueAllocationPercentage = (
  allocatedPallets: number,
  requiredPallets: number
): number => {
  if (
    !Number.isFinite(requiredPallets) ||
    requiredPallets <= 0
  ) {
    return 0;
  }

  if (!Number.isFinite(allocatedPallets)) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      (allocatedPallets / requiredPallets) * 100
    )
  );
};

// Get score description
export const getRescueScoreLabel = (
  score: number
): string => {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Strong";
  if (score >= 50) return "Moderate";
  if (score > 0) return "Limited";

  return "No score";
};

// Get score color
export const getRescueScoreStyle = (
  score: number
): string => {
  if (score >= 90) {
    return "bg-emerald-50 text-emerald-700";
  }

  if (score >= 75) {
    return "bg-cyan-50 text-cyan-700";
  }

  if (score >= 50) {
    return "bg-amber-50 text-amber-700";
  }

  return "bg-red-50 text-red-700";
};

// Check whether allocation is complete
export const isRescueAllocationComplete = (
  plan: Pick<
    RescuePlan,
    | "requiredPallets"
    | "allocatedPallets"
    | "unallocatedPallets"
  >
): boolean => {
  return (
    plan.requiredPallets > 0 &&
    plan.allocatedPallets === plan.requiredPallets &&
    plan.unallocatedPallets === 0
  );
};

// Get total affected pallets
export const getTotalAffectedPallets = (
  plan: Pick<RescuePlan, "affectedTrucks">
): number => {
  return plan.affectedTrucks.reduce(
    (total, truck) => total + truck.palletCount,
    0
  );
};

// Get total assigned pallets
export const getTotalAssignedPallets = (
  plan: Pick<RescuePlan, "assignments">
): number => {
  return plan.assignments.reduce(
    (total, assignment) => total + assignment.palletCount,
    0
  );
};

// Extract ID from populated or unpopulated reference
export const getRescueReferenceId = (
  reference: string | { _id: string }
): string => {
  return typeof reference === "string"
    ? reference
    : reference._id;
};

// Readable API error
export const getRescueApiErrorMessage = (
  error: unknown
): string => {
  if (
    typeof error !== "object" ||
    error === null
  ) {
    return "Something went wrong. Please try again.";
  }

  if ("data" in error) {
    const response = error.data;

    if (
      typeof response === "object" &&
      response !== null
    ) {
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

    if (
      typeof response === "string" &&
      response.trim()
    ) {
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

// Check whether a plan can be approved
export const canApproveRescuePlan = (
  plan: RescuePlan
): boolean => {
  return (
    plan.status === "PROPOSED" &&
    isRescueAllocationComplete(plan)
  );
};

// Check whether a plan can be rejected
export const canRejectRescuePlan = (
  plan: RescuePlan
): boolean => {
  return plan.status === "PROPOSED";
};

// Check whether a plan can be executed
export const canExecuteRescuePlan = (
  plan: RescuePlan
): boolean => {
  return (
    plan.status === "APPROVED" &&
    isRescueAllocationComplete(plan)
  );
};
