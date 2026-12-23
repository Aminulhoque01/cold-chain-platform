
                    {eligibleEmergencies.map((emergency) => {
                      const shipment =
                        typeof emergency.shipmentId === "string"
                          ? null
                          : emergency.shipmentId;

                      return (
                        <option
                          key={emergency._id}
                          value={emergency._id}
                        >
                          {shipment?.shipmentNumber ?? "Shipment"} —{" "}
                          {emergency.reason.replaceAll("_", " ")} (
                          {emergency.severity})
                        </option>
                      );
                    })}
                  </select>
                </label>

                {!isLoadingEmergencies &&
                  !isEmergencyError &&
                  eligibleEmergencies.length === 0 && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <p className="text-xs font-semibold text-amber-900">
                        No eligible emergencies
                      </p>

                      <p className="mt-1 text-xs leading-5 text-amber-800">
                        A rescue plan requires an active emergency whose
                        shipment is currently DISRUPTED.
                      </p>
                    </div>
                  )}
              </section>

              {/* Selected emergency information */}
              {selectedEmergency && (
                <>
                  <section className="rounded-2xl border border-slate-200 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Emergency reason
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-900">
                          {selectedEmergency.reason.replaceAll("_", " ")}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                          emergencySeverityStyles[
                            selectedEmergency.severity
                          ]
                        }`}
                      >
                        {emergencySeverityLabels[
                          selectedEmergency.severity
                        ]}
                      </span>
                    </div>

                    <div className="mt-3">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                        {emergencyStatusLabels[
                          selectedEmergency.status
                        ]}
                      </span>
                    </div>

                    {selectedShipment && (
                      <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                        <div>
                          <p className="text-[10px] font-semibold uppercase text-slate-400">
                            Shipment
                          </p>

                          <p className="mt-1 text-sm font-semibold text-slate-900">
                            {selectedShipment.shipmentNumber}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {selectedShipment.customerName}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-semibold uppercase text-slate-400">
                            Shipment status
                          </p>

                          <p className="mt-1 text-sm font-semibold text-slate-900">
                            {selectedShipment.status}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            Priority: {selectedShipment.priority}
                          </p>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* Affected cargo */}
                  <section>
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Truck
                          size={17}
                          className="text-cyan-700"
                        />

                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Affected cargo
                        </h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-200 p-4">
                        <p className="text-[10px] font-semibold uppercase text-slate-400">
                          Affected trucks
                        </p>

                        <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-slate-900">
                          <Truck size={19} className="text-cyan-700" />
                          {selectedEmergency.affectedTrucks.length}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-4">
                        <p className="text-[10px] font-semibold uppercase text-slate-400">
                          Affected pallets
                        </p>

                        <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-slate-900">
                          <Package size={19} className="text-cyan-700" />
                          {affectedPallets}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 space-y-2">
                      {selectedEmergency.affectedTrucks.map(
                        (truck, index) => (
                          <div
                            key={`${truck.truckNumber}-${index}`}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                          >
                            <p className="text-sm font-semibold text-slate-800">
                              {truck.truckNumber}
                            </p>

                            <span className="text-xs font-semibold text-amber-700">
                              {truck.palletCount} pallets
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </section>
                </>
              )}

              {/* Planner information */}
              <div className="rounded-xl border border-cyan-100 bg-cyan-50/60 p-4">
                <div className="flex items-center gap-2">
                  <Sparkles
                    size={17}
                    className="text-cyan-700"
                  />

                  <p className="text-xs font-bold text-cyan-900">
                    Local Rescue Planner
                  </p>
                </div>

                <p className="mt-2 text-xs leading-5 text-cyan-800">
                  The planner evaluates truck temperature compatibility,
                  ordered routes and available capacity. It ranks eligible
                  trucks and creates pallet allocation recommendations.
                </p>

                <p className="mt-2 text-[10px] text-cyan-700">
                  No external AI API key is required.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
          >
            {generatedPlan ? "Close" : "Cancel"}
          </button>

          {generatedPlan ? (
            <button
              type="button"
              onClick={() => onClose()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-6 py-3 text-xs font-bold text-white transition hover:bg-cyan-800"
            >
              View in rescue planner
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGenerate}
              disabled={
                isGenerating ||
                isLoadingEmergencies ||
                !selectedEmergency
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-900/10 transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Generate rescue plan
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
</CodeBlock>

**এই Modal-এর গুরুত্বপূর্ণ বিষয়:**

- শুধু সক্রিয় Emergency নির্বাচনযোগ্য।
- Shipment `DISRUPTED` না হলে Generate করা যাবে না।
- Generation-এর পর Proposed বা Failed ফলাফল আলাদাভাবে দেখাবে।
- Allocated ও Unallocated Pallets দেখা যাবে।
- Replacement Truck-এর Score দেখা যাবে।

এখন ফাইলটি তৈরি করে `done` বলো। এরপর Rescue Planner-এর মূল List Page তৈরি করব, যেখানে প্রতি পেজে ১০টি Plan, Search, Status Filter এবং Pagination থাকবে।

<!-- Original message ID: e42db00e-8e1b-45ec-bf01-a78e3248edf7 -->

### 112. User prompt / input — 2026-12-20 22:48:31 BDT

done
rescue.utils create kora hoi nai oita koro

<!-- Original message ID: 01b35629-9fdd-4f1b-9153-49e9a2d38c69 -->

### 113. ChatGPT response — 2026-12-20 22:48:33 BDT

ঠিক আছে। এবার `rescue.utils.ts` ফাইলটি তৈরি করি। আগের Rescue Plan Details Drawer এবং Generate Modal—দুটোতেই এই Utility Functions ব্যবহার হচ্ছে।

## Step 8 — `src/utils/rescue.utils.ts`

নতুন ফাইল তৈরি করো:

`apps/web/src/utils/rescue.utils.ts`

সম্পূর্ণ code Copy-Paste করো।

<CodeBlock language="typescript" id="rescue-utils-final">
import type {
  RescuePlanStatus,
  RescuePlan,
} from "../redux/types/rescue.types";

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
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days}d ago`;
};

// Calculate allocation percentage
export const getRescueAllocationPercentage = (
  allocatedPallets: number,
  requiredPallets: number
): number => {
  if (
    !Number.isFinite(requiredPallets) ||
    requiredPallets <= 0 ||
    !Number.isFinite(allocatedPallets)
  ) {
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
    (total, assignment) =>
      total + assignment.palletCount,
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
</CodeBlock>

এখন ফাইলটি Save করে `done` বলো। এরপর Rescue Planner-এর মূল Dashboard ও Pagination তৈরি করব।

<!-- Original message ID: 2a78f889-e6fa-47df-9d83-ba6f6ef10fce -->

### 114. User prompt / input — 2026-12-20 22:50:11 BDT

done

<!-- Original message ID: f3bca188-6e1e-49c6-9294-d45b0569bbdf -->

### 115. ChatGPT response — 2026-12-20 22:50:22 BDT

ঠিক আছে। এবার **Rescue Planner-এর মূল Page** তৈরি করি।

ফাইল তৈরি করো:

`apps/web/src/pages/rescue/RescuePage.tsx`

নিচের সম্পূর্ণ কোডটি বসাও।

```tsx
import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  Clock,
  Eye,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";

import { useGetRescuePlansQuery } from "../../redux/api/rescueApi";

import type {
  RescuePlan,
  RescuePlanStatus,
} from "../../redux/types/rescue.types";

import CreateRescuePlanModal from "../../components/rescue/CreateRescuePlanModal";
import RescuePlanDetailsDrawer from "../../components/rescue/RescuePlanDetailsDrawer";

import {
  formatRescueDate,
  getRescueApiErrorMessage,
} from "../../utils/rescue.utils";

const PAGE_LIMIT = 10;

const statusOptions: {
  label: string;
  value: "" | RescuePlanStatus;
}[] = [
  { label: "All Statuses", value: "" },
  { label: "Proposed", value: "PROPOSED" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Executed", value: "EXECUTED" },
  { label: "Failed", value: "FAILED" },
  { label: "Expired", value: "EXPIRED" },
];

const getStatusStyle = (status: RescuePlanStatus) => {
  switch (status) {
    case "PROPOSED":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "APPROVED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "REJECTED":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "EXECUTED":
      return "bg-cyan-50 text-cyan-700 border-cyan-200";
    case "FAILED":
      return "bg-red-50 text-red-700 border-red-200";
    case "EXPIRED":
      return "bg-gray-100 text-gray-600 border-gray-200";
    default:
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
};

const getStatusLabel = (status: RescuePlanStatus) => {
  const labels: Record<RescuePlanStatus, string> = {
    PROPOSED: "Proposed",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    EXECUTED: "Executed",
    FAILED: "Failed",
    EXPIRED: "Expired",
  };

  return labels[status] || status;
};

const getAllocationPercentage = (plan: RescuePlan) => {
  if (plan.requiredPallets <= 0) return 0;

  return Math.min(
    100,
    Math.round((plan.allocatedPallets / plan.requiredPallets) * 100)
  );
};

const getEmergencyLabel = (plan: RescuePlan) => {
  const emergency = plan.emergencyId;

  if (typeof emergency === "object" && emergency !== null) {
    return emergency.reason?.replaceAll("_", " ") || "Emergency";
  }

  return "Emergency";
};

const getShipmentLabel = (plan: RescuePlan) => {
  const shipment = plan.shipmentId;

  if (typeof shipment === "object" && shipment !== null) {
    return shipment.shipmentNumber || "Unknown shipment";
  }

  return "Unknown shipment";
};

const getPlanReference = (plan: RescuePlan) => {
  return String(plan._id);
};

const RescuePage = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | RescuePlanStatus>("");

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [lastGeneratedPlanId, setLastGeneratedPlanId] = useState<
    string | null
  >(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const queryParams = useMemo(
    () => ({
      page,
      limit: PAGE_LIMIT,
      search: search.trim() || undefined,
      status: status || undefined,
    }),
    [page, search, status]
  );

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetRescuePlansQuery(queryParams);

  const rescuePlans = data?.rescuePlans ?? [];
  const pagination = data?.pagination;

  const totalPlans = pagination?.total ?? 0;
  const totalPages = Math.max(
    1,
    pagination?.totalPages ??
      Math.ceil(totalPlans / PAGE_LIMIT)
  );

  const pageStats = useMemo(() => {
    return {
      proposed: rescuePlans.filter(
        (plan) => plan.status === "PROPOSED"
      ).length,
      approved: rescuePlans.filter(
        (plan) => plan.status === "APPROVED"
      ).length,
      executed: rescuePlans.filter(
        (plan) => plan.status === "EXECUTED"
      ).length,
    };
  }, [rescuePlans]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value as "" | RescuePlanStatus);
    setPage(1);
  };

  const handleGenerated = (plan: RescuePlan) => {
    setLastGeneratedPlanId(String(plan._id));
    setPage(1);
  };

  const handleCreateModalClose = () => {
    setIsCreateModalOpen(false);

    if (lastGeneratedPlanId) {
      setSelectedPlanId(lastGeneratedPlanId);
      setLastGeneratedPlanId(null);
    }
  };

  const handleRefresh = () => {
    void refetch();
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
              <Truck size={21} />
            </div>

            <span className="text-sm font-semibold uppercase tracking-wider text-cyan-700">
              Operations Management
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Rescue Planner
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Generate and manage emergency shipment rescue plans. Review
            replacement truck assignments, approve plans, and execute
            operational reallocations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700"
          >
            <Plus size={17} />
            Generate Rescue Plan
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Rescue Plans
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {totalPlans}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Across all filtered results
              </p>
            </div>

            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <ClipboardList size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Proposed
              </p>

              <h2 className="mt-2 text-3xl font-bold text-blue-700">
                {pageStats.proposed}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                On current page
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Clock size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Approved
              </p>

              <h2 className="mt-2 text-3xl font-bold text-emerald-700">
                {pageStats.approved}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                On current page
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <ShieldCheck size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Executed
              </p>

              <h2 className="mt-2 text-3xl font-bold text-cyan-700">
                {pageStats.executed}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                On current page
              </p>
            </div>

            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <Truck size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Plans Section */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Search and Filters */}
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Rescue Plans
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Search and review generated rescue plans.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 sm:min-w-[280px]">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    handleSearchChange(event.target.value)
                  }
                  placeholder="Search plan, shipment, truck..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    <XCircle size={17} />
                  </button>
                )}
              </div>

              <select
                value={status}
                onChange={(event) =>
                  handleStatusChange(event.target.value)
                }
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <Loader2 size={30} className="animate-spin text-cyan-600" />

            <p className="text-sm font-medium text-slate-500">
              Loading rescue plans...
            </p>
          </div>
        )}

        {/* Error */}
        {!isLoading && error && (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
            <div className="mb-3 rounded-full bg-red-50 p-4 text-red-600">
              <AlertCircle size={28} />
            </div>

            <h3 className="font-semibold text-slate-900">
              Unable to load rescue plans
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              {getRescueApiErrorMessage(error)}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && rescuePlans.length === 0 && (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 rounded-2xl bg-slate-100 p-5 text-slate-400">
              <ClipboardList size={34} />
            </div>

            <h3 className="text-lg font-semibold text-slate-900">
              No rescue plans found
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              {search || status
                ? "Try changing your search term or status filter."
                : "There are no rescue plans yet. Generate a plan from an active emergency."}
            </p>

            {!search && !status && (
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
              >
                <Plus size={17} />
                Generate First Plan
              </button>
            )}
          </div>
        )}

        {/* Desktop Table */}
        {!isLoading && !error && rescuePlans.length > 0 && (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-200">
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Rescue Plan
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Emergency / Shipment
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Allocation
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Replacement Trucks
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Status
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Generated
                    </th>

                    <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {rescuePlans.map((plan) => {
                    const percentage = getAllocationPercentage(plan);

                    return (
                      <tr
                        key={plan._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">
                            #{getPlanReference(plan).slice(-8)}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Planner v{plan.plannerVersion}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold capitalize text-slate-800">
                            {getEmergencyLabel(plan).toLowerCase()}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {getShipmentLabel(plan)}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-semibold text-slate-800">
                              {plan.allocatedPallets}/
                              {plan.requiredPallets}
                            </span>

                            <span className="text-xs font-medium text-slate-500">
                              {percentage}%
                            </span>
                          </div>

                          <div className="mt-2 h-2 w-32 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${
                                percentage === 100
                                  ? "bg-emerald-500"
                                  : "bg-amber-500"
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>

                          {plan.unallocatedPallets > 0 && (
                            <p className="mt-1 text-xs text-amber-600">
                              {plan.unallocatedPallets} unallocated
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <Truck
                              size={16}
                              className="text-slate-400"
                            />

                            <span className="text-sm font-medium text-slate-700">
                              {plan.assignments?.length ?? 0} truck(s)
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-slate-400">
                            {plan.assignments
                              ?.map((assignment) => assignment.truckNumber)
                              .filter(Boolean)
                              .slice(0, 2)
                              .join(", ") || "No assignments"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                              plan.status
                            )}`}
                          >
                            {getStatusLabel(plan.status)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm text-slate-700">
                            {formatRescueDate(plan.generatedAt)}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedPlanId(String(plan._id))
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-4 md:hidden">
              {rescuePlans.map((plan) => {
                const percentage = getAllocationPercentage(plan);

                return (
                  <div
                    key={plan._id}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">
                          Rescue #{getPlanReference(plan).slice(-8)}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {getShipmentLabel(plan)}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                          plan.status
                        )}`}
                      >
                        {getStatusLabel(plan.status)}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Allocation</span>

                        <span className="font-semibold text-slate-800">
                          {plan.allocatedPallets}/{plan.requiredPallets}{" "}
                          pallets
                        </span>
                      </div>

                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            percentage === 100
                              ? "bg-emerald-500"
                              : "bg-amber-500"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      {plan.unallocatedPallets > 0 && (
                        <p className="mt-1 text-xs text-amber-600">
                          {plan.unallocatedPallets} pallets unallocated
                        </p>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                      <div>
                        <p className="text-xs text-slate-400">
                          Emergency
                        </p>

                        <p className="mt-1 text-sm font-medium capitalize text-slate-700">
                          {getEmergencyLabel(plan).toLowerCase()}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Replacement Trucks
                        </p>

                        <p className="mt-1 text-sm font-medium text-slate-700">
                          {plan.assignments?.length ?? 0} truck(s)
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-xs text-slate-400">
                        {formatRescueDate(plan.generatedAt)}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedPlanId(String(plan._id))
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100"
                      >
                        <Eye size={14} />
                        View Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {totalPlans === 0
                    ? 0
                    : (page - 1) * PAGE_LIMIT + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-slate-700">
                  {Math.min(page * PAGE_LIMIT, totalPlans)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {totalPlans}
                </span>{" "}
                rescue plans
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1 || isFetching}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={15} />
                  Previous
                </button>

                <span className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
                  {page} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) =>
                      Math.min(totalPages, current + 1)
                    )
                  }
                  disabled={page >= totalPages || isFetching}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Background Fetch Indicator */}
      {!isLoading && isFetching && (
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 size={14} className="animate-spin" />
          Updating rescue plans...
        </div>
      )}

      {/* Generate Rescue Plan Modal */}
      <CreateRescuePlanModal
        isOpen={isCreateModalOpen}
        onClose={handleCreateModalClose}
        onGenerated={handleGenerated}
      />

      {/* Rescue Plan Details Drawer */}
      {selectedPlanId && (
        <RescuePlanDetailsDrawer
          planId={selectedPlanId}
          onClose={() => setSelectedPlanId(null)}
        />
      )}
    </div>
  );
};

export default RescuePage;
```

কোড বসিয়ে save করো। তারপর `done` বলো। এরপর `App.tsx`-এ Rescue Planner route connect করব, তারপর TypeScript/build error থাকলে সেগুলো একসাথে ঠিক করব।

<!-- Original message ID: 21dd3856-c6fc-4d87-8a81-823d5121b82d -->

---

## Conversation 22: Greeting in Bengali (21)

- **Conversation ID:** `6b280834-3b2c-83ee-a001-58ad03460152`
- **Started:** 2026-12-20 22:54:13 BDT
- **Last included message:** 2026-12-21 13:03:06 BDT
- **Visible messages included:** 141

### 1. ChatGPT response — 2026-12-20 22:50:22 BDT

ঠিক আছে। এবার **Rescue Planner-এর মূল Page** তৈরি করি।

ফাইল তৈরি করো:

`apps/web/src/pages/rescue/RescuePage.tsx`

নিচের সম্পূর্ণ কোডটি বসাও।

```tsx
import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  Clock,
  Eye,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";

import { useGetRescuePlansQuery } from "../../redux/api/rescueApi";

import type {
  RescuePlan,
  RescuePlanStatus,
} from "../../redux/types/rescue.types";

import CreateRescuePlanModal from "../../components/rescue/CreateRescuePlanModal";
import RescuePlanDetailsDrawer from "../../components/rescue/RescuePlanDetailsDrawer";

import {
  formatRescueDate,
  getRescueApiErrorMessage,
} from "../../utils/rescue.utils";

const PAGE_LIMIT = 10;

const statusOptions: {
  label: string;
  value: "" | RescuePlanStatus;
}[] = [
  { label: "All Statuses", value: "" },
  { label: "Proposed", value: "PROPOSED" },
  { label: "Approved", value: "APPROVED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Executed", value: "EXECUTED" },
  { label: "Failed", value: "FAILED" },
  { label: "Expired", value: "EXPIRED" },
];

const getStatusStyle = (status: RescuePlanStatus) => {
  switch (status) {
    case "PROPOSED":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "APPROVED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "REJECTED":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "EXECUTED":
      return "bg-cyan-50 text-cyan-700 border-cyan-200";
    case "FAILED":
      return "bg-red-50 text-red-700 border-red-200";
    case "EXPIRED":
      return "bg-gray-100 text-gray-600 border-gray-200";
    default:
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
};

const getStatusLabel = (status: RescuePlanStatus) => {
  const labels: Record<RescuePlanStatus, string> = {
    PROPOSED: "Proposed",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    EXECUTED: "Executed",
    FAILED: "Failed",
    EXPIRED: "Expired",
  };

  return labels[status] || status;
};

const getAllocationPercentage = (plan: RescuePlan) => {
  if (plan.requiredPallets <= 0) return 0;

  return Math.min(
    100,
    Math.round((plan.allocatedPallets / plan.requiredPallets) * 100)
  );
};

const getEmergencyLabel = (plan: RescuePlan) => {
  const emergency = plan.emergencyId;

  if (typeof emergency === "object" && emergency !== null) {
    return emergency.reason?.replaceAll("_", " ") || "Emergency";
  }

  return "Emergency";
};

const getShipmentLabel = (plan: RescuePlan) => {
  const shipment = plan.shipmentId;

  if (typeof shipment === "object" && shipment !== null) {
    return shipment.shipmentNumber || "Unknown shipment";
  }

  return "Unknown shipment";
};

const getPlanReference = (plan: RescuePlan) => {
  return String(plan._id);
};

const RescuePage = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | RescuePlanStatus>("");

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [lastGeneratedPlanId, setLastGeneratedPlanId] = useState<
    string | null
  >(null);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  const queryParams = useMemo(
    () => ({
      page,
      limit: PAGE_LIMIT,
      search: search.trim() || undefined,
      status: status || undefined,
    }),
    [page, search, status]
  );

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetRescuePlansQuery(queryParams);

  const rescuePlans = data?.rescuePlans ?? [];
  const pagination = data?.pagination;

  const totalPlans = pagination?.total ?? 0;
  const totalPages = Math.max(
    1,
    pagination?.totalPages ??
      Math.ceil(totalPlans / PAGE_LIMIT)
  );

  const pageStats = useMemo(() => {
    return {
      proposed: rescuePlans.filter(
        (plan) => plan.status === "PROPOSED"
      ).length,
      approved: rescuePlans.filter(
        (plan) => plan.status === "APPROVED"
      ).length,
      executed: rescuePlans.filter(
        (plan) => plan.status === "EXECUTED"
      ).length,
    };
  }, [rescuePlans]);

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value as "" | RescuePlanStatus);
    setPage(1);
  };

  const handleGenerated = (plan: RescuePlan) => {
    setLastGeneratedPlanId(String(plan._id));
    setPage(1);
  };

  const handleCreateModalClose = () => {
    setIsCreateModalOpen(false);

    if (lastGeneratedPlanId) {
      setSelectedPlanId(lastGeneratedPlanId);
      setLastGeneratedPlanId(null);
    }
  };

  const handleRefresh = () => {
    void refetch();
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
              <Truck size={21} />
            </div>

            <span className="text-sm font-semibold uppercase tracking-wider text-cyan-700">
              Operations Management
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Rescue Planner
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Generate and manage emergency shipment rescue plans. Review
            replacement truck assignments, approve plans, and execute
            operational reallocations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700"
          >
            <Plus size={17} />
            Generate Rescue Plan
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Rescue Plans
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {totalPlans}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Across all filtered results
              </p>
            </div>

            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <ClipboardList size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Proposed
              </p>

              <h2 className="mt-2 text-3xl font-bold text-blue-700">
                {pageStats.proposed}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                On current page
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Clock size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Approved
              </p>

              <h2 className="mt-2 text-3xl font-bold text-emerald-700">
                {pageStats.approved}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                On current page
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <ShieldCheck size={22} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Executed
              </p>

              <h2 className="mt-2 text-3xl font-bold text-cyan-700">
                {pageStats.executed}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                On current page
              </p>
            </div>

            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <Truck size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Plans Section */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Search and Filters */}
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Rescue Plans
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Search and review generated rescue plans.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 sm:min-w-[280px]">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    handleSearchChange(event.target.value)
                  }
                  placeholder="Search plan, shipment, truck..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                    aria-label="Clear search"
                  >
                    <XCircle size={17} />
                  </button>
                )}
              </div>

              <select
                value={status}
                onChange={(event) =>
                  handleStatusChange(event.target.value)
                }
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <Loader2 size={30} className="animate-spin text-cyan-600" />

            <p className="text-sm font-medium text-slate-500">
              Loading rescue plans...
            </p>
          </div>
        )}

        {/* Error */}
        {!isLoading && error && (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
            <div className="mb-3 rounded-full bg-red-50 p-4 text-red-600">
              <AlertCircle size={28} />
            </div>

            <h3 className="font-semibold text-slate-900">
              Unable to load rescue plans
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              {getRescueApiErrorMessage(error)}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && rescuePlans.length === 0 && (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 rounded-2xl bg-slate-100 p-5 text-slate-400">
              <ClipboardList size={34} />
            </div>

            <h3 className="text-lg font-semibold text-slate-900">
              No rescue plans found
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              {search || status
                ? "Try changing your search term or status filter."
                : "There are no rescue plans yet. Generate a plan from an active emergency."}
            </p>

            {!search && !status && (
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-700"
              >
                <Plus size={17} />
                Generate First Plan
              </button>
            )}
          </div>
        )}

        {/* Desktop Table */}
        {!isLoading && !error && rescuePlans.length > 0 && (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-200">
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Rescue Plan
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Emergency / Shipment
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Allocation
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Replacement Trucks
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Status
                    </th>

                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Generated
                    </th>

                    <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {rescuePlans.map((plan) => {
                    const percentage = getAllocationPercentage(plan);

                    return (
                      <tr
                        key={plan._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">
                            #{getPlanReference(plan).slice(-8)}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Planner v{plan.plannerVersion}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold capitalize text-slate-800">
                            {getEmergencyLabel(plan).toLowerCase()}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {getShipmentLabel(plan)}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-sm font-semibold text-slate-800">
                              {plan.allocatedPallets}/
                              {plan.requiredPallets}
                            </span>

                            <span className="text-xs font-medium text-slate-500">
                              {percentage}%
                            </span>
                          </div>

                          <div className="mt-2 h-2 w-32 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={`h-full rounded-full ${
                                percentage === 100
                                  ? "bg-emerald-500"
                                  : "bg-amber-500"
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>

                          {plan.unallocatedPallets > 0 && (
                            <p className="mt-1 text-xs text-amber-600">
                              {plan.unallocatedPallets} unallocated
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <Truck
                              size={16}
                              className="text-slate-400"
                            />

                            <span className="text-sm font-medium text-slate-700">
                              {plan.assignments?.length ?? 0} truck(s)
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-slate-400">
                            {plan.assignments
                              ?.map((assignment) => assignment.truckNumber)
                              .filter(Boolean)
                              .slice(0, 2)
                              .join(", ") || "No assignments"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                              plan.status
                            )}`}
                          >
                            {getStatusLabel(plan.status)}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm text-slate-700">
                            {formatRescueDate(plan.generatedAt)}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedPlanId(String(plan._id))
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 p-4 md:hidden">
              {rescuePlans.map((plan) => {
                const percentage = getAllocationPercentage(plan);

                return (
                  <div
                    key={plan._id}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">
                          Rescue #{getPlanReference(plan).slice(-8)}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {getShipmentLabel(plan)}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                          plan.status
                        )}`}
                      >
                        {getStatusLabel(plan.status)}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">Allocation</span>

                        <span className="font-semibold text-slate-800">
                          {plan.allocatedPallets}/{plan.requiredPallets}{" "}
                          pallets
                        </span>
                      </div>

                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            percentage === 100
                              ? "bg-emerald-500"
                              : "bg-amber-500"
                          }`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      {plan.unallocatedPallets > 0 && (
                        <p className="mt-1 text-xs text-amber-600">
                          {plan.unallocatedPallets} pallets unallocated
                        </p>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                      <div>
                        <p className="text-xs text-slate-400">
                          Emergency
                        </p>

                        <p className="mt-1 text-sm font-medium capitalize text-slate-700">
                          {getEmergencyLabel(plan).toLowerCase()}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-400">
                          Replacement Trucks
                        </p>

                        <p className="mt-1 text-sm font-medium text-slate-700">
                          {plan.assignments?.length ?? 0} truck(s)
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-xs text-slate-400">
                        {formatRescueDate(plan.generatedAt)}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedPlanId(String(plan._id))
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:bg-cyan-100"
                      >
                        <Eye size={14} />
                        View Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {totalPlans === 0
                    ? 0
                    : (page - 1) * PAGE_LIMIT + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-slate-700">
                  {Math.min(page * PAGE_LIMIT, totalPlans)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {totalPlans}
                </span>{" "}
                rescue plans
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1 || isFetching}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={15} />
                  Previous
                </button>

                <span className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
                  {page} / {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) =>
                      Math.min(totalPages, current + 1)
                    )
                  }
                  disabled={page >= totalPages || isFetching}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Background Fetch Indicator */}
      {!isLoading && isFetching && (
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 size={14} className="animate-spin" />
          Updating rescue plans...
        </div>
      )}

      {/* Generate Rescue Plan Modal */}
      <CreateRescuePlanModal
        isOpen={isCreateModalOpen}
        onClose={handleCreateModalClose}
        onGenerated={handleGenerated}
      />

      {/* Rescue Plan Details Drawer */}
      {selectedPlanId && (
        <RescuePlanDetailsDrawer
          planId={selectedPlanId}
          onClose={() => setSelectedPlanId(null)}
        />
      )}
    </div>
  );
};

export default RescuePage;
```

কোড বসিয়ে save করো। তারপর `done` বলো। এরপর `App.tsx`-এ Rescue Planner route connect করব, তারপর TypeScript/build error থাকলে সেগুলো একসাথে ঠিক করব।

<!-- Original message ID: 21dd3856-c6fc-4d87-8a81-823d5121b82d -->

### 2. User prompt / input — 2026-12-20 22:55:24 BDT

Type '{ isOpen: boolean; onClose: () => void; onGenerated: (plan: RescuePlan) => void; }' is not assignable to type 'IntrinsicAttributes & CreateRescuePlanModalProps'.
  Property 'isOpen' does not exist on type 'IntrinsicAttributes & CreateRescuePlanModalProps'.ts(2322)
(property) isOpen: boolean
Type '{ planId: string; onClose: () => void; }' is not assignable to type 'IntrinsicAttributes & RescuePlanDetailsDrawerProps'.
  Property 'planId' does not exist on type 'IntrinsicAttributes & RescuePlanDetailsDrawerProps'.ts(2322)
(property) planId: string
<CreateRescuePlanModal
        isOpen={isCreateModalOpen}
        onClose={handleCreateModalClose}
        onGenerated={handleGenerated}
      />
<RescuePlanDetailsDrawer
          planId={selectedPlanId}
          onClose={() => setSelectedPlanId(null)}
        />
eisob e kano error dhorche?

<!-- Original message ID: 195c2a32-e456-4e47-9c17-a6b378f90562 -->

### 3. ChatGPT response — 2026-12-20 22:55:28 BDT

এই error দুটো হচ্ছে কারণ `RescuePage.tsx`-এ আমি যে prop names ব্যবহার করেছি, সেগুলো তোমার দুইটি component-এর declared props-এর সঙ্গে মেলেনি। এটা আমার কোডের mismatch।

**কেন error হচ্ছে:**

1. `CreateRescuePlanModal`-এর `CreateRescuePlanModalProps`-এ `isOpen` নামে property নেই।
2. `RescuePlanDetailsDrawer`-এর `RescuePlanDetailsDrawerProps`-এ `planId` নামে property নেই।

তাই TypeScript বলছে, এই props দুটো component গ্রহণ করতে পারছে না।

ভুলভাবে অনুমান করে নতুন prop name দিতে চাই না। তুমি শুধু এই দুই ফাইলের একদম উপরের অংশটুকু পাঠাও:

- `CreateRescuePlanModal.tsx` — `CreateRescuePlanModalProps` interface/type এবং component declaration।
- `RescuePlanDetailsDrawer.tsx` — `RescuePlanDetailsDrawerProps` interface/type এবং component declaration।

আমি সেগুলোর সঙ্গে মিলিয়ে তোমাকে **সংশোধিত সম্পূর্ণ `RescuePage.tsx`** দেব, যাতে শুধু copy-paste করলেই হয়।

<!-- Original message ID: d90da091-1203-48c7-a707-665414800f01 -->

### 4. User prompt / input — 2026-12-20 22:57:06 BDT

import { useState } from "react";

import {
  AlertCircle,
  LoaderCircle,
  X,
  Route,
  ShieldAlert,
  Truck,
  Package,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
} from "lucide-react";

import { useGetEmergenciesQuery } from "../../redux/api/emergencyApi";

import { useGenerateRescuePlanMutation } from "../../redux/api/rescueApi";

import {
  getRescueApiErrorMessage,
  formatRescueDate,
} from "../../utils/rescue.utils";

import {
  emergencySeverityLabels,
  emergencySeverityStyles,
  emergencyStatusLabels,
} from "../../utils/emergency.utils";

import type { Emergency } from "../../redux/types/emergency.types";
import type { RescuePlan } from "../../redux/types/rescue.types";

interface CreateRescuePlanModalProps {
  onClose: () => void;
  onGenerated?: (plan: RescuePlan) => void;
}

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

export default function CreateRescuePlanModal({
  onClose,
  onGenerated,
}: CreateRescuePlanModalProps) {
  const {
    data: emergencyData,
    isLoading: isLoadingEmergencies,
    isError: isEmergencyError,
    error: emergencyError,
  } = useGetEmergenciesQuery({
    page: 1,
    limit: 100,
  });

  const [generateRescuePlan, generateState] =
    useGenerateRescuePlanMutation();

  const emergencies = emergencyData?.emergencies ?? [];

  const [emergencyId, setEmergencyId] = useState("");

  const [generatedPlan, setGeneratedPlan] =
    useState<RescuePlan | null>(null);

  const [submissionError, setSubmissionError] =
    useState("");

  const isGenerating = generateState.isLoading;

  // Only active emergencies with disrupted shipments.
  const eligibleEmergencies = emergencies.filter(
    (emergency) => {
      const shipment =
        typeof emergency.shipmentId === "string"
          ? null
          : emergency.shipmentId;

      const active =
        emergency.status === "REPORTED" ||
        emergency.status === "INVESTIGATING" ||
        emergency.status === "ACTION_REQUIRED";

      return (
        active &&
        shipment?.status === "DISRUPTED"
      );
    }
  );

  const selectedEmergency: Emergency | undefined =
    eligibleEmergencies.find(
      (emergency) => emergency._id === emergencyId
    );

  const selectedShipment =
    selectedEmergency &&
    typeof selectedEmergency.shipmentId !== "string"
      ? selectedEmergency.shipmentId
      : null;

  const affectedPallets =
    selectedEmergency?.affectedTrucks.reduce(
      (total, truck) => total + truck.palletCount,
      0
    ) ?? 0;

  const handleGenerate = async () => {
    setSubmissionError("");

    if (!emergencyId) {
      setSubmissionError(
        "Please select an emergency first."
      );
      return;
    }

    try {
      const plan = await generateRescuePlan({
        emergencyId,
      }).unwrap();

      setGeneratedPlan(plan);

      onGenerated?.(plan);
    } catch (error: unknown) {
      setSubmissionError(
        getRescueApiErrorMessage(error)
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-3 sm:p-6">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        disabled={isGenerating}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-rescue-title"
        className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <Route size={22} />
            </div>

            <div>
              <h2
                id="create-rescue-title"
                className="text-lg font-bold text-slate-900"
              >
                Generate Rescue Plan
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Generate replacement truck recommendations for an emergency.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            aria-label="Close"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        {/* Content */}
        <div className="custom-scrollbar max-h-[68vh] space-y-6 overflow-y-auto px-6 py-6">
          {/* API error */}
          {isEmergencyError && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0"
              />

              <span>
                {getRescueApiErrorMessage(emergencyError)}
              </span>
            </div>
          )}

          {/* Generation error */}
          {submissionError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
            >
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0"
              />

              <span>{submissionError}</span>
            </div>
          )}

          {/* Generated plan result */}
          {generatedPlan ? (
            <div className="space-y-5">
              <div
                className={`rounded-2xl border p-5 ${
                  generatedPlan.status === "PROPOSED"
                    ? "border-emerald-200 bg-emerald-50/60"
                    : "border-amber-200 bg-amber-50/60"
                }`}
              >
                <div className="flex items-start gap-3">
                  {generatedPlan.status === "PROPOSED" ? (
                    <CheckCircle2
                      size={24}
                      className="shrink-0 text-emerald-700"
                    />
                  ) : (
                    <AlertTriangle
                      size={24}
                      className="shrink-0 text-amber-700"
                    />
                  )}

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {generatedPlan.status === "PROPOSED"
                        ? "Rescue recommendation generated"
                        : "Incomplete rescue recommendation"}
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-slate-600">
                      {generatedPlan.status === "PROPOSED"
                        ? "A complete replacement allocation has been generated. Review the plan before approving it."
                        : "There is insufficient compatible capacity for a complete allocation. Review the unallocated pallets before taking further action."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Result metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Required
                  </p>

                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {generatedPlan.requiredPallets}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Allocated
                  </p>

                  <p className="mt-2 text-2xl font-bold text-emerald-700">
                    {generatedPlan.allocatedPallets}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Remaining
                  </p>

                  <p className="mt-2 text-2xl font-bold text-red-600">
                    {generatedPlan.unallocatedPallets}
                  </p>
                </div>
              </div>

              {/* Assignments */}
              <section>
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Recommended replacement trucks
                </h3>

                {generatedPlan.assignments.length > 0 ? (
                  <div className="space-y-2">
                    {generatedPlan.assignments.map(
                      (assignment, index) => (
                        <div
                          key={`${assignment.truckNumber}-${index}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                              <Truck size={18} />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {assignment.truckNumber}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                {assignment.palletCount} pallets assigned
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            <p className="text-lg font-bold text-emerald-700">
                              {assignment.score}
                            </p>

                            <p className="text-[10px] text-slate-400">
                              Score
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">
                    No compatible replacement trucks found.
                  </p>
                )}
              </section>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-700">
                  Plan information
                </p>

                <p className="mt-2 break-all font-mono text-xs text-slate-500">
                  {generatedPlan._id}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Generated: {formatRescueDate(generatedPlan.generatedAt)}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Emergency selection */}
              <section>
                <div className="mb-4 flex items-center gap-2">
                  <ShieldAlert
                    size={18}
                    className="text-red-600"
                  />

                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Select an emergency
                  </h3>
                </div>

                <label className="text-xs font-semibold text-slate-700">
                  Emergency

                  <select
                    required
                    value={emergencyId}
                    onChange={(event) => {
                      setEmergencyId(event.target.value);
                      setSubmissionError("");
                    }}
                    disabled={
                      isLoadingEmergencies || isGenerating
                    }
                    className={fieldClass}
                  >
                    <option value="">
                      {isLoadingEmergencies
                        ? "Loading emergencies..."
                        : "Select an eligible emergency"}
                    </option>

                    {eligibleEmergencies.map((emergency) => {
                      const shipment =
                        typeof emergency.shipmentId === "string"
                          ? null
                          : emergency.shipmentId;

                      return (
                        <option
                          key={emergency._id}
                          value={emergency._id}
                        >
                          {shipment?.shipmentNumber ?? "Shipment"} —{" "}
                          {emergency.reason.replaceAll("_", " ")} (
                          {emergency.severity})
                        </option>
                      );
                    })}
                  </select>
                </label>

                {!isLoadingEmergencies &&
                  !isEmergencyError &&
                  eligibleEmergencies.length === 0 && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <p className="text-xs font-semibold text-amber-900">
                        No eligible emergencies
                      </p>

                      <p className="mt-1 text-xs leading-5 text-amber-800">
                        A rescue plan requires an active emergency whose
                        shipment is currently DISRUPTED.
                      </p>
                    </div>
                  )}
              </section>

              {/* Selected emergency information */}
              {selectedEmergency && (
                <>
                  <section className="rounded-2xl border border-slate-200 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Emergency reason
                        </p>

                        <p className="mt-1 text-sm font-bold text-slate-900">
                          {selectedEmergency.reason.replaceAll("_", " ")}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                          emergencySeverityStyles[
                            selectedEmergency.severity
                          ]
                        }`}
                      >
                        {emergencySeverityLabels[
                          selectedEmergency.severity
                        ]}
                      </span>
                    </div>

                    <div className="mt-3">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                        {emergencyStatusLabels[
                          selectedEmergency.status
                        ]}
                      </span>
                    </div>

                    {selectedShipment && (
                      <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                        <div>
                          <p className="text-[10px] font-semibold uppercase text-slate-400">
                            Shipment
                          </p>

                          <p className="mt-1 text-sm font-semibold text-slate-900">
                            {selectedShipment.shipmentNumber}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {selectedShipment.customerName}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-semibold uppercase text-slate-400">
                            Shipment status
                          </p>

                          <p className="mt-1 text-sm font-semibold text-slate-900">
                            {selectedShipment.status}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            Priority: {selectedShipment.priority}
                          </p>
                        </div>
                      </div>
                    )}
                  </section>

                  {/* Affected cargo */}
                  <section>
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Truck
                          size={17}
                          className="text-cyan-700"
                        />

                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Affected cargo
                        </h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-200 p-4">
                        <p className="text-[10px] font-semibold uppercase text-slate-400">
                          Affected trucks
                        </p>

                        <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-slate-900">
                          <Truck size={19} className="text-cyan-700" />
                          {selectedEmergency.affectedTrucks.length}
                        </p>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-4">
                        <p className="text-[10px] font-semibold uppercase text-slate-400">
                          Affected pallets
                        </p>

                        <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-slate-900">
                          <Package size={19} className="text-cyan-700" />
                          {affectedPallets}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 space-y-2">
                      {selectedEmergency.affectedTrucks.map(
                        (truck, index) => (
                          <div
                            key={`${truck.truckNumber}-${index}`}
                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
                          >
                            <p className="text-sm font-semibold text-slate-800">
                              {truck.truckNumber}
                            </p>

                            <span className="text-xs font-semibold text-amber-700">
                              {truck.palletCount} pallets
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  </section>
                </>
              )}

              {/* Planner information */}
              <div className="rounded-xl border border-cyan-100 bg-cyan-50/60 p-4">
                <div className="flex items-center gap-2">
                  <Sparkles
                    size={17}
                    className="text-cyan-700"
                  />

                  <p className="text-xs font-bold text-cyan-900">
                    Local Rescue Planner
                  </p>
                </div>

                <p className="mt-2 text-xs leading-5 text-cyan-800">
                  The planner evaluates truck temperature compatibility,
                  ordered routes and available capacity. It ranks eligible
                  trucks and creates pallet allocation recommendations.
                </p>

                <p className="mt-2 text-[10px] text-cyan-700">
                  No external AI API key is required.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
          >
            {generatedPlan ? "Close" : "Cancel"}
          </button>

          {generatedPlan ? (
            <button
              type="button"
              onClick={() => onClose()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-6 py-3 text-xs font-bold text-white transition hover:bg-cyan-800"
            >
              View in rescue planner
              <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGenerate}
              disabled={
                isGenerating ||
                isLoadingEmergencies ||
                !selectedEmergency
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-900/10 transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Generate rescue plan
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}


import { useState, type FormEvent } from "react";

import {
  X,
  AlertCircle,
  LoaderCircle,
  Truck,
  Package,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Play,
  ClipboardCheck,
  Thermometer,
  Route,
  FileText,
  User,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import {
  useGetRescuePlanByIdQuery,
  useApproveRescuePlanMutation,
  useRejectRescuePlanMutation,
  useExecuteRescuePlanMutation,
} from "../../redux/api/rescueApi";

import {
  rescueStatusLabels,
  rescueStatusStyles,
  formatRescueDate,
  getRescuePlanAge,
  getRescueAllocationPercentage,
  getRescueScoreLabel,
  getRescueScoreStyle,
  getRescueReferenceId,
  getRescueApiErrorMessage,
  getTotalAffectedPallets,
  getTotalAssignedPallets,
  canApproveRescuePlan,
  canRejectRescuePlan,
  canExecuteRescuePlan,
} from "../../utils/rescue.utils";

interface RescuePlanDetailsDrawerProps {
  rescuePlanId: string;
  onClose: () => void;
}

type RescueAction = "approve" | "reject" | "execute" | null;

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

const labelClass = "text-xs font-semibold text-slate-700";

export default function RescuePlanDetailsDrawer({
  rescuePlanId,
  onClose,
}: RescuePlanDetailsDrawerProps) {
  const {
    data: plan,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetRescuePlanByIdQuery(rescuePlanId);

  const [approveRescuePlan, approveState] =
    useApproveRescuePlanMutation();

  const [rejectRescuePlan, rejectState] =
    useRejectRescuePlanMutation();

  const [executeRescuePlan, executeState] =
    useExecuteRescuePlanMutation();

  const [selectedAction, setSelectedAction] =
    useState<RescueAction>(null);

  const [approvedBy, setApprovedBy] = useState("");
  const [rejectedBy, setRejectedBy] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [executedBy, setExecutedBy] = useState("");

  const [submissionError, setSubmissionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isActionLoading =
    approveState.isLoading ||
    rejectState.isLoading ||
    executeState.isLoading;

  const handleSelectAction = (action: RescueAction) => {
    setSelectedAction(action);
    setSubmissionError("");
    setSuccessMessage("");
  };

  const handleActionSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSubmissionError("");
    setSuccessMessage("");

    if (!plan || !selectedAction) {
      return;
    }

    try {
      if (selectedAction === "approve") {
        if (approvedBy.trim().length < 2) {
          setSubmissionError(
            "Approver name must contain at least 2 characters."
          );
          return;
        }

        await approveRescuePlan({
          id: rescuePlanId,
          body: {
            approvedBy: approvedBy.trim(),
          },
        }).unwrap();

        setSuccessMessage(
          "Rescue plan approved successfully."
        );
      }

      if (selectedAction === "reject") {
        if (rejectedBy.trim().length < 2) {
          setSubmissionError(
            "Rejector name must contain at least 2 characters."
          );
          return;
        }

        if (rejectionReason.trim().length < 5) {
          setSubmissionError(
            "Rejection reason must contain at least 5 characters."
          );
          return;
        }

        await rejectRescuePlan({
          id: rescuePlanId,
          body: {
            rejectedBy: rejectedBy.trim(),
            rejectionReason: rejectionReason.trim(),
          },
        }).unwrap();

        setSuccessMessage(
          "Rescue plan rejected successfully."
        );
      }

      if (selectedAction === "execute") {
        if (executedBy.trim().length < 2) {
          setSubmissionError(
            "Executor name must contain at least 2 characters."
          );
          return;
        }

        const result = await executeRescuePlan({
          id: rescuePlanId,
          body: {
            executedBy: executedBy.trim(),
          },
        }).unwrap();

        setSuccessMessage(result.message);
      }

      setSelectedAction(null);

      await refetch();
    } catch (error: unknown) {
      setSubmissionError(
        getRescueApiErrorMessage(error)
      );
    }
  };

  const handleRefresh = () => {
    setSubmissionError("");
    setSuccessMessage("");
    refetch();
  };

  const emergency =
    plan &&
    typeof plan.emergencyId !== "string"
      ? plan.emergencyId
      : null;

  const shipment =
    plan &&
    typeof plan.shipmentId !== "string"
      ? plan.shipmentId
      : null;

  const allocationPercentage = plan
    ? getRescueAllocationPercentage(
        plan.allocatedPallets,
        plan.requiredPallets
      )
    : 0;

  const totalAffectedPallets = plan
    ? getTotalAffectedPallets(plan)
    : 0;

  const totalAssignedPallets = plan
    ? getTotalAssignedPallets(plan)
    : 0;

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close rescue plan details"
        onClick={onClose}
        disabled={isActionLoading}
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
      />

      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="rescue-details-title"
        className="relative flex h-full w-full max-w-3xl flex-col border-l border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <Route size={22} />
            </div>

            <div>
              <h2
                id="rescue-details-title"
                className="text-lg font-bold text-slate-900"
              >
                Rescue Plan Details
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Review assignments and manage rescue operations.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isActionLoading}
            aria-label="Close"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {/* Loading */}
          {isLoading && (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
              <LoaderCircle
                size={32}
                className="animate-spin text-cyan-600"
              />

              <p className="text-sm text-slate-500">
                Loading rescue plan...
              </p>
            </div>
          )}

          {/* Error */}
          {isError && !isLoading && (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <AlertCircle
                size={36}
                className="text-red-500"
              />

              <h3 className="mt-3 font-semibold text-slate-900">
                Failed to load rescue plan
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {getRescueApiErrorMessage(error)}
              </p>

              <button
                type="button"
                onClick={handleRefresh}
                className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white"
              >
                Retry
              </button>
            </div>
          )}

          {/* Plan information */}
          {!isLoading && !isError && plan && (
            <div className="space-y-6">
              {/* Feedback */}
              {submissionError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
                >
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{submissionError}</span>
                </div>
              )}

              {successMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-700"
                >
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{successMessage}</span>
                </div>
              )}

              {/* Plan overview */}
              <section className="rounded-2xl border border-slate-200 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Rescue Plan ID
                    </p>

                    <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900">
                      {plan._id}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                      rescueStatusStyles[plan.status]
                    }`}
                  >
                    {rescueStatusLabels[plan.status]}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Planner Version
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      v{plan.plannerVersion}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Generated
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {formatRescueDate(plan.generatedAt)}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {getRescuePlanAge(plan.generatedAt)}
                    </p>
                  </div>
                </div>
              </section>

              {/* Allocation summary */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Package
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Allocation overview
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Required
                    </p>

                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {plan.requiredPallets}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Allocated
                    </p>

                    <p className="mt-2 text-2xl font-bold text-emerald-700">
                      {plan.allocatedPallets}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Unallocated
                    </p>

                    <p className="mt-2 text-2xl font-bold text-red-600">
                      {plan.unallocatedPallets}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Assignments
                    </p>

                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {plan.assignments.length}
                    </p>
                  </div>
                </div>

                {/* Allocation progress */}
                <div className="mt-4 rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-slate-700">
                      Capacity allocation progress
                    </p>

                    <span className="text-sm font-bold text-slate-900">
                      {allocationPercentage.toFixed(0)}%
                    </span>
                  </div>

                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                      style={{
                        width: `${allocationPercentage}%`,
                      }}
                    />
                  </div>

                  <div className="mt-2 flex justify-between text-[10px] text-slate-400">
                    <span>
                      {totalAssignedPallets} assigned pallets
                    </span>

                    <span>
                      {totalAffectedPallets} affected pallets
                    </span>
                  </div>
                </div>
              </section>

              {/* Emergency and shipment */}
              <section className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <ShieldCheck
                      size={17}
                      className="text-red-600"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Emergency
                    </h3>
                  </div>

                  {emergency ? (
                    <>
                      <p className="text-sm font-semibold text-slate-900">
                        {emergency.reason.replaceAll("_", " ")}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        Severity: {emergency.severity}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Status: {emergency.status.replaceAll("_", " ")}
                      </p>

                      <p className="mt-3 break-all text-[10px] text-slate-400">
                        ID: {emergency._id}
                      </p>
                    </>
                  ) : (
                    <p className="break-all text-xs text-slate-500">
                      {getRescueReferenceId(plan.emergencyId)}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Package
                      size={17}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Shipment
                    </h3>
                  </div>

                  {shipment ? (
                    <>
                      <p className="text-sm font-semibold text-slate-900">
                        {shipment.shipmentNumber}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        {shipment.customerName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Priority: {shipment.priority}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Status: {shipment.status.replaceAll("_", " ")}
                      </p>
                    </>
                  ) : (
                    <p className="break-all text-xs text-slate-500">
                      {getRescueReferenceId(plan.shipmentId)}
                    </p>
                  )}
                </div>
              </section>

              {/* Affected trucks */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Truck
                    size={18}
                    className="text-red-600"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Affected trucks
                  </h3>
                </div>

                <div className="space-y-3">
                  {plan.affectedTrucks.map((affected, index) => (
                    <div
                      key={`${getRescueReferenceId(
                        affected.truckId
                      )}-${index}`}
                      className="rounded-xl border border-red-100 bg-red-50/30 p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
                            <Truck size={18} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900">
                              {affected.truckNumber}
                            </p>

                            <p className="mt-1 truncate text-[10px] text-slate-400">
                              {getRescueReferenceId(
                                affected.truckId
                              )}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                          {affected.palletCount} pallets
                        </span>
                      </div>
                    </div>
                  ))}

                  {plan.affectedTrucks.length === 0 && (
                    <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-500">
                      No affected trucks recorded.
                    </p>
                  )}
                </div>
              </section>

              {/* Replacement assignments */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Route
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Replacement truck assignments
                  </h3>
                </div>

                {plan.assignments.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
                    <Truck
                      size={27}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-2 text-sm font-semibold text-slate-600">
                      No replacement assignments
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      This plan does not contain any truck assignments.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {plan.assignments.map(
                      (assignment, index) => {
                        const truckInfo =
                          typeof assignment.truckId === "string"
                            ? null
                            : assignment.truckId;

                        return (
                          <div
                            key={`${getRescueReferenceId(
                              assignment.truckId
                            )}-${index}`}
                            className="overflow-hidden rounded-2xl border border-slate-200"
                          >
                            <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4">
                              <div className="flex min-w-0 items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                  <Truck size={19} />
                                </div>

                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-slate-900">
                                    {assignment.truckNumber}
                                  </p>

                                  {truckInfo && (
                                    <p className="mt-1 text-xs text-slate-500">
                                      {truckInfo.status.replaceAll("_", " ")}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div
                                className={`shrink-0 rounded-xl px-3 py-2 text-center ${getRescueScoreStyle(
                                  assignment.score
                                )}`}
                              >
                                <p className="text-lg font-bold">
                                  {assignment.score}
                                </p>

                                <p className="text-[9px] font-semibold">
                                  {getRescueScoreLabel(assignment.score)}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
                              <div>
                                <p className="text-[10px] text-slate-400">
                                  Assigned pallets
                                </p>

                                <p className="mt-1 text-sm font-bold text-slate-900">
                                  {assignment.palletCount}
                                </p>
                              </div>

                              <div>
                                <p className="text-[10px] text-slate-400">
                                  Available capacity
                                </p>

                                <p className="mt-1 text-sm font-bold text-slate-900">
                                  {assignment.compatibility.capacityAvailable}
                                </p>
                              </div>

                              <div className="col-span-2 sm:col-span-1">
                                <p className="text-[10px] text-slate-400">
                                  Current hub
                                </p>

                                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                                  <MapPin size={13} className="text-cyan-700" />
                                  {truckInfo?.currentLocation?.hubId ?? "See truck record"}
                                </p>
                              </div>
                            </div>

                            {/* Compatibility */}
                            <div className="space-y-2 border-t border-slate-100 px-4 py-3">
                              <div className="flex items-center gap-2 text-xs">
                                {assignment.compatibility.temperatureCompatible ? (
                                  <CheckCircle2
                                    size={15}
                                    className="text-emerald-600"
                                  />
                                ) : (
                                  <XCircle
                                    size={15}
                                    className="text-red-600"
                                  />
                                )}

                                <Thermometer
                                  size={13}
                                  className="text-slate-400"
                                />

                                <span className="text-slate-600">
                                  Temperature compatible
                                </span>
                              </div>

                              <div className="flex items-center gap-2 text-xs">
                                {assignment.compatibility.routeCompatible ? (
                                  <CheckCircle2
                                    size={15}
                                    className="text-emerald-600"
                                  />
                                ) : (
                                  <XCircle
                                    size={15}
                                    className="text-red-600"
                                  />
                                )}

                                <Route
                                  size={13}
                                  className="text-slate-400"
                                />

                                <span className="text-slate-600">
                                  Route compatible
                                </span>
                              </div>
                            </div>

                            {/* Recommendation reasons */}
                            {assignment.reasons.length > 0 && (
                              <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
                                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                  Recommendation reasons
                                </p>

                                <ul className="space-y-1.5">
                                  {assignment.reasons.map(
                                    (reason, reasonIndex) => (
                                      <li
                                        key={reasonIndex}
                                        className="flex items-start gap-2 text-xs leading-5 text-slate-600"
                                      >
                                        <CheckCircle2
                                          size={13}
                                          className="mt-1 shrink-0 text-emerald-600"
                                        />

                                        {reason}
                                      </li>
                                    )
                                  )}
                                </ul>
                              </div>
                            )}
                          </div>
                        );
                      }
                    )}
                  </div>
                )}
              </section>

              {/* Approval history */}
              {(plan.approvedAt ||
                plan.rejectedAt ||
                plan.executedAt) && (
                <section className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Clock
                      size={17}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Plan activity history
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {plan.approvedAt && (
                      <div className="flex gap-3">
                        <CheckCircle2
                          size={17}
                          className="mt-0.5 shrink-0 text-emerald-600"
                        />

                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            Approved by {plan.approvedBy}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {formatRescueDate(plan.approvedAt)}
                          </p>
                        </div>
                      </div>
                    )}

                    {plan.rejectedAt && (
                      <div className="flex gap-3">
                        <XCircle
                          size={17}
                          className="mt-0.5 shrink-0 text-red-600"
                        />

                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            Rejected by {plan.rejectedBy}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {formatRescueDate(plan.rejectedAt)}
                          </p>

                          {plan.rejectionReason && (
                            <p className="mt-2 text-xs leading-5 text-slate-600">
                              {plan.rejectionReason}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {plan.executedAt && (
                      <div className="flex gap-3">
                        <Play
                          size={17}
                          className="mt-0.5 shrink-0 text-violet-600"
                        />

                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            Rescue plan executed
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {formatRescueDate(plan.executedAt)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {plan.executionNotes && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <p className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <FileText size={14} />
                        Execution notes
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">
                        {plan.executionNotes}
                      </p>
                    </div>
                  )}
                </section>
              )}

              {/* Action selection */}
              {(canApproveRescuePlan(plan) ||
                canRejectRescuePlan(plan) ||
                canExecuteRescuePlan(plan)) && (
                <section className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <ClipboardCheck
                      size={18}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Dispatcher actions
                    </h3>
                  </div>

                  {!selectedAction ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {canApproveRescuePlan(plan) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("approve")
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-800"
                        >
                          <CheckCircle2 size={16} />
                          Approve plan
                        </button>
                      )}

                      {canRejectRescuePlan(plan) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("reject")
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-xs font-bold text-red-700 transition hover:bg-red-50"
                        >
                          <XCircle size={16} />
                          Reject plan
                        </button>
                      )}

                      {canExecuteRescuePlan(plan) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("execute")
                          }
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-violet-800 sm:col-span-2"
                        >
                          <Play size={16} />
                          Execute approved plan
                        </button>
                      )}
                    </div>
                  ) : (
                    <form
                      onSubmit={handleActionSubmit}
                      className="space-y-4"
                    >
                      {/* Approve form */}
                      {selectedAction === "approve" && (
                        <>
                          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                            <p className="text-xs leading-5 text-emerald-800">
                              You are approving a complete rescue allocation.
                              Review the replacement trucks and pallet counts
                              before continuing.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Approved by

                            <div className="relative">
                              <User
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                              />

                              <input
                                required
                                minLength={2}
                                maxLength={100}
                                value={approvedBy}
                                onChange={(event) =>
                                  setApprovedBy(event.target.value)
                                }
                                disabled={isActionLoading}
                                placeholder="Dispatcher name"
                                className={`${fieldClass} pl-10`}
                              />
                            </div>
                          </label>
                        </>
                      )}

                      {/* Reject form */}
                      {selectedAction === "reject" && (
                        <>
                          <div className="rounded-xl border border-red-100 bg-red-50 p-3">
                            <p className="text-xs leading-5 text-red-800">
                              This will permanently mark this proposed plan
                              as rejected. A rejected plan cannot be approved
                              or executed later.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Rejected by

                            <input
                              required
                              minLength={2}
                              maxLength={100}
                              value={rejectedBy}
                              onChange={(event) =>
                                setRejectedBy(event.target.value)
                              }
                              disabled={isActionLoading}
                              placeholder="Dispatcher name"
                              className={fieldClass}
                            />
                          </label>

                          <label className={labelClass}>
                            Rejection reason

                            <textarea
                              required
                              minLength={5}
                              maxLength={2000}
                              rows={3}
                              value={rejectionReason}
                              onChange={(event) =>
                                setRejectionReason(event.target.value)
                              }
                              disabled={isActionLoading}
                              placeholder="Explain why this plan is being rejected..."
                              className={`${fieldClass} resize-y`}
                            />
                          </label>
                        </>
                      )}

                      {/* Execute form */}
                      {selectedAction === "execute" && (
                        <>
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                            <p className="text-xs leading-5 text-amber-800">
                              Executing the plan changes the shipment's
                              database allocations and reserves replacement
                              truck capacity atomically. The shipment remains
                              DISRUPTED until physical cargo transfer is
                              separately confirmed.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Executed by

                            <input
                              required
                              minLength={2}
                              maxLength={100}
                              value={executedBy}
                              onChange={(event) =>
                                setExecutedBy(event.target.value)
                              }
                              disabled={isActionLoading}
                              placeholder="Dispatcher name"
                              className={fieldClass}
                            />
                          </label>
                        </>
                      )}

                      {/* Form buttons */}
                      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction(null)
                          }
                          disabled={isActionLoading}
                          className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          disabled={isActionLoading}
                          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                            selectedAction === "approve"
                              ? "bg-emerald-700 hover:bg-emerald-800"
                              : selectedAction === "reject"
                                ? "bg-red-600 hover:bg-red-700"
                                : "bg-violet-700 hover:bg-violet-800"
                          }`}
                        >
                          {isActionLoading ? (
                            <>
                              <LoaderCircle
                                size={15}
                                className="animate-spin"
                              />

                              Processing...
                            </>
                          ) : (
                            <>
                              {selectedAction === "approve" && (
                                <>
                                  <CheckCircle2 size={15} />
                                  Confirm approval
                                </>
                              )}

                              {selectedAction === "reject" && (
                                <>
                                  <XCircle size={15} />
                                  Confirm rejection
                                </>
                              )}

                              {selectedAction === "execute" && (
                                <>
                                  <Play size={15} />
                                  Execute plan
                                </>
                              )}
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              )}

              {/* Workflow information */}
              {plan.status === "EXECUTED" && (
                <section className="rounded-2xl border border-violet-200 bg-violet-50/50 p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      size={20}
                      className="mt-0.5 shrink-0 text-violet-700"
                    />

                    <div>
                      <h3 className="text-sm font-bold text-violet-900">
                        Database reassignment executed
                      </h3>

                      <p className="mt-2 text-xs leading-5 text-violet-800">
                        Replacement allocations have been recorded. This
                        does not confirm that physical cargo transfer has
                        occurred. The Emergency Management page must be
                        used to confirm the actual physical transfer.
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Created and updated */}
              <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Created
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-700">
                      {formatRescueDate(plan.createdAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Last updated
                    </p>

                    <p className="mt-1 text-xs font-medium text-slate-700">
                      {formatRescueDate(plan.updatedAt)}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-7">
          <span className="text-xs text-slate-400">
            Rescue Operations
          </span>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isActionLoading || isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
            <ArrowRight size={14} />
          </button>
        </div>
      </aside>
    </div>
  );
}

<!-- Original message ID: 5eae1cd5-611a-4ac6-aa1c-51786f9bc78d -->

### 5. ChatGPT response — 2026-12-20 22:57:13 BDT

এখন কারণটা পরিষ্কার। তোমার পাঠানো component code অনুযায়ী prop-এর নাম আলাদা। `CreateRescuePlanModal` নিজেই modal overlay তৈরি করে, তাই `isOpen` লাগে না। আর Drawer-এর prop হলো `rescuePlanId`, `planId` নয়।

`RescuePage.tsx`-এর নিচের অংশটা replace করো।

```tsx
      {/* Generate Rescue Plan Modal */}
      {isCreateModalOpen && (
        <CreateRescuePlanModal
          onClose={handleCreateModalClose}
          onGenerated={handleGenerated}
        />
      )}

      {/* Rescue Plan Details Drawer */}
      {selectedPlanId && (
        <RescuePlanDetailsDrawer
          rescuePlanId={selectedPlanId}
          onClose={() => setSelectedPlanId(null)}
        />
      )}
```

**আর কিছু পরিবর্তন লাগবে না।**

এখন flow হবে:

1. `Generate Rescue Plan` ক্লিক করলে modal render হবে।
2. Plan generate হলে `lastGeneratedPlanId`-এ ID save হবে।
3. `View in rescue planner` বা `Close` ক্লিক করলে modal বন্ধ হবে এবং সেই plan-এর details drawer খুলবে।
4. Drawer সঠিক `rescuePlanId` দিয়ে API থেকে details আনবে।

Save করে TypeScript error check করো।

<!-- Original message ID: 0d95bfdf-caa0-453e-8feb-4285b7225467 -->

### 6. User prompt / input — 2026-12-20 23:00:44 BDT

done

<!-- Original message ID: b9cc2e28-e42c-4b7b-8331-b51ff12dd661 -->

### 7. ChatGPT response — 2026-12-20 23:00:46 BDT

এবার `RescuePage`-কে অ্যাপের routing-এর সঙ্গে connect করব।

`apps/web/src/App.tsx` ফাইলে এই import যোগ করো:

```tsx
import RescuePage from "./pages/rescue/RescuePage";
```

এরপর আগের Rescue Planner placeholder route:

```tsx
<Route
  path="rescue"
  element={
    <ModulePlaceholder
      title="Rescue Planner"
      description="..."
      icon={RouteIcon}
    />
  }
/>
```

এটা replace করে দাও:

```tsx
<Route path="rescue" element={<RescuePage />} />
```

এখন save করো। তারপর `npm run build` চালিয়ে যে TypeScript error আসবে, সেগুলো পাঠাও।

<!-- Original message ID: 107ae3f0-ea28-4871-b1fe-4ed063153c68 -->

### 8. User prompt / input — 2026-12-20 23:09:42 BDT

done

<!-- Original message ID: e2b10bf3-5aa1-4ea1-b8f6-76f68c34a8a0 -->

### 9. ChatGPT response — 2026-12-20 23:09:43 BDT

ভালো। এবার `apps/web` folder-এর terminal-এ এই command চালাও:

```bash
npm run build
```

Build সম্পন্ন হলে পুরো error output পাঠাও। কোনো error না থাকলে সেটাও জানাও। এরপর Rescue Planner-এর API integration ও UI test করব।

<!-- Original message ID: d9d55622-2222-4a84-9013-a9808f946bfa -->

### 10. User prompt / input — 2026-12-20 23:09:59 BDT

build done

<!-- Original message ID: 9aadb266-0f03-4cdc-8f67-5acd8d09f28e -->

### 11. ChatGPT response — 2026-12-20 23:10:01 BDT

চমৎকার! Build successful মানে Rescue Planner-এর TypeScript compilation ঠিক আছে। এখন runtime test করব।

`apps/web` folder থেকে চালাও:

```bash
npm run dev
```

Browser-এ খোলো:

`http://localhost:5173/rescue`

**এখন এই ৩টি বিষয় check করো:**

1. Rescue Planner page load হচ্ছে কি না।
2. আগের rescue plans list এবং pagination ঠিকমতো দেখাচ্ছে কি না।
3. `Generate Rescue Plan` ক্লিক করলে eligible emergency list আসছে কি না।

এরপর কী দেখাচ্ছে জানাও। পরের ধাপে Generate → Approve → Execute workflow test করব।

<!-- Original message ID: e9ec4824-9cee-45cd-8a72-423be0a7a46d -->

### 12. User prompt / input — 2026-12-20 23:10:37 BDT

ha dekhache

<!-- Original message ID: ce710206-9eec-4509-8b36-a61de1603b68 -->

### 13. ChatGPT response — 2026-12-20 23:10:39 BDT

চমৎকার! এবার Rescue Planner-এর **Generate workflow** test করি।

1. `Generate Rescue Plan` ক্লিক করো।
2. একটি eligible emergency select করো।
3. `Generate rescue plan` ক্লিক করো।
4. Result-এ Required, Allocated, Remaining pallets এবং recommended replacement trucks দেখাচ্ছে কি না check করো।

**এখনই Approve বা Execute করবে না।** আগে generated result-এর screenshot অথবা response পাঠাও। তারপর পরবর্তী ধাপ করব।

<!-- Original message ID: 0358f1db-5eeb-4747-945d-e12653673901 -->

### 14. User prompt / input — 2026-12-20 23:11:38 BDT

[Image attachment in original message: asset_pointer=sediment://file_00000000e2a8821192b39aa96fbb934e; dimensions=1348x587; size_bytes=146864. Image bytes are not embedded here.][Image attachment in original message: asset_pointer=sediment://file_0000000087388211ac16a0dc1f759699; dimensions=988x65; size_bytes=2690. Image bytes are not embedded here.][Image attachment in original message: asset_pointer=sediment://file_000000005df88211a801f5e616612185; dimensions=765x602; size_bytes=15810. Image bytes are not embedded here.]

<!-- Original message ID: de6e98e9-ea9e-4b0e-82a6-d99609052f17 -->

### 15. ChatGPT response — 2026-12-20 23:11:52 BDT

Screenshot দেখে একটা সমস্যা চোখে পড়ছে। Rescue Planner-এর data ও pagination একে অপরের সঙ্গে মিলছে না।

**যা দেখা যাচ্ছে:**

1. Status filter-এ `Approved` নির্বাচিত, কিন্তু table-এ `Executed` plan দেখা যাচ্ছে।
2. Summary-তে `Total Rescue Plans = 0`, অথচ table-এ record আছে।
3. Pagination-এ `Showing 0 to 0 of 0` দেখাচ্ছে।
4. Details Drawer-এ যে plan দেখা যাচ্ছে, সেটি আগে থেকেই `Executed` এবং ৫/৫ pallet allocated।

এটা ঠিক না করে Generate → Approve → Execute workflow test করা উচিত হবে না।

**আগে এই দুটি ফাইলের সম্পূর্ণ কোড পাঠাও:**

- `apps/web/src/redux/api/rescueApi.ts`
- `apps/api/src/app/modules/rescue/rescue.query.service.ts`

আমি API response mapping, status filtering এবং pagination-এর সমস্যা খুঁজে সংশোধিত সম্পূর্ণ কোড দেব।

<!-- Original message ID: 6383d6e4-7e07-4fb4-ac29-afc15150080f -->

### 16. User prompt / input — 2026-12-20 23:13:10 BDT

import { baseApi } from "./baseApi";

import type {
  RescuePlan,
  RescueApiResponse,
  GenerateRescuePlanRequest,
  ApproveRescuePlanRequest,
  RejectRescuePlanRequest,
  ExecuteRescuePlanRequest,
  RescueExecutionResult,
  GetRescuePlansParams,
  RescuePlanListResult,
  PaginatedRescueApiResponse,
} from "../types/rescue.types";

interface RescuePlansByEmergencyArg {
  emergencyId: string;
  params?: GetRescuePlansParams;
}

export const rescueApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: All rescue plans with pagination and filters
    getRescuePlans: builder.query<
      RescuePlanListResult,
      GetRescuePlansParams | void
    >({
      query: (params) => ({
        url: "/rescue",
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedRescueApiResponse
      ): RescuePlanListResult => ({
        rescuePlans: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.rescuePlans.map((plan) => ({
                type: "RescuePlans" as const,
                id: plan._id,
              })),
              {
                type: "RescuePlans" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "RescuePlans" as const,
                id: "LIST",
              },
            ],
    }),

    // GET: Single rescue plan
    getRescuePlanById: builder.query<RescuePlan, string>({
      query: (id) => ({
        url: `/rescue/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: RescueApiResponse<RescuePlan>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "RescuePlans",
          id,
        },
      ],
    }),

    // GET: Rescue plans by emergency
    getRescuePlansByEmergency: builder.query<
      RescuePlanListResult,
      RescuePlansByEmergencyArg
    >({
      query: ({ emergencyId, params }) => ({
        url: `/rescue/emergency/${emergencyId}`,
        method: "GET",
        params: params ?? {
          page: 1,
          limit: 10,
        },
      }),

      transformResponse: (
        response: PaginatedRescueApiResponse
      ): RescuePlanListResult => ({
        rescuePlans: response.data,
        pagination: response.pagination,
      }),

      providesTags: (_result, _error, arg) => [
        {
          type: "RescuePlans",
          id: `EMERGENCY-${arg.emergencyId}`,
        },
      ],
    }),

    // POST: Generate rescue plan
    generateRescuePlan: builder.mutation<
      RescuePlan,
      GenerateRescuePlanRequest
    >({
      query: (body) => ({
        url: "/rescue/generate",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: RescueApiResponse<RescuePlan>
      ) => response.data,

      invalidatesTags: [
        {
          type: "RescuePlans",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // PATCH: Approve rescue plan
    approveRescuePlan: builder.mutation<
      RescuePlan,
      {
        id: string;
        body: ApproveRescuePlanRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/rescue/${id}/approve`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: RescueApiResponse<RescuePlan>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "RescuePlans",
          id: arg.id,
        },
        {
          type: "RescuePlans",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // PATCH: Reject rescue plan
    rejectRescuePlan: builder.mutation<
      RescuePlan,
      {
        id: string;
        body: RejectRescuePlanRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/rescue/${id}/reject`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: RescueApiResponse<RescuePlan>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "RescuePlans",
          id: arg.id,
        },
        {
          type: "RescuePlans",
          id: "LIST",
        },
        "Dashboard",
        "AuditLogs",
      ],
    }),

    // POST: Execute approved rescue plan
    executeRescuePlan: builder.mutation<
      RescueExecutionResult,
      {
        id: string;
        body: ExecuteRescuePlanRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/rescue/${id}/execute`,
        method: "POST",
        body,
      }),

      transformResponse: (
        response: RescueApiResponse<RescueExecutionResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "RescuePlans",
          id: arg.id,
        },
        {
          type: "RescuePlans",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "LIST",
        },
        {
          type: "Emergencies",
          id: "TRIAGE",
        },
        {
          type: "Shipments",
          id: "LIST",
        },
        "Trucks",
        "Dashboard",
        "AuditLogs",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetRescuePlansQuery,
  useGetRescuePlanByIdQuery,
  useGetRescuePlansByEmergencyQuery,
  useGenerateRescuePlanMutation,
  useApproveRescuePlanMutation,
  useRejectRescuePlanMutation,
  useExecuteRescuePlanMutation,
} = rescueApi;


import mongoose from "mongoose";

import RescuePlan from "./rescue.model";
import Emergency from "../emergencies/emergency.model";
import Shipment from "../shipments/shipment.model";

import { RescuePlanStatus } from "./rescue.interface";

import AppError from "../../utils/AppError";

interface RescuePlanQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

interface RescuePlanFilter {
  [key: string]: any;
}

const escapeRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

class RescueQueryService {
  // Build search and status filters
  private async buildFilter(
    query: RescuePlanQuery
  ): Promise<RescuePlanFilter> {
    const filter: RescuePlanFilter = {};

    // Status filter
    if (query.status?.trim()) {
      const status = query.status.trim();

      if (
        !Object.values(RescuePlanStatus).includes(
          status as RescuePlanStatus
        )
      ) {
        throw new AppError("Invalid rescue plan status", 400);
      }

      filter.status = status;
    }

    // Global search
    if (query.search?.trim()) {
      const searchValue = query.search.trim();

      const searchRegex = new RegExp(
        escapeRegex(searchValue),
        "i"
      );

      // Find matching emergencies
      const matchingEmergencyIds = await Emergency.find({
        $or: [
          { reason: searchRegex },
          { severity: searchRegex },
          { status: searchRegex },
          { description: searchRegex },
        ],
      }).distinct("_id");

      // Find matching shipments
      const matchingShipmentIds = await Shipment.find({
        $or: [
          { shipmentNumber: searchRegex },
          { customerName: searchRegex },
        ],
      }).distinct("_id");

      const searchConditions: RescuePlanFilter[] = [
        { plannerVersion: searchRegex },
        { status: searchRegex },
        { "assignments.truckNumber": searchRegex },
        { "affectedTrucks.truckNumber": searchRegex },
      ];

      if (matchingEmergencyIds.length > 0) {
        searchConditions.push({
          emergencyId: {
            $in: matchingEmergencyIds,
          },
        });
      }

      if (matchingShipmentIds.length > 0) {
        searchConditions.push({
          shipmentId: {
            $in: matchingShipmentIds,
          },
        });
      }

      // Search by Rescue Plan ID
      if (
        mongoose.Types.ObjectId.isValid(searchValue)
      ) {
        searchConditions.push({
          _id: searchValue,
        });
      }

      filter.$or = searchConditions;
    }

    return filter;
  }

  // Get all rescue plans with pagination
  async getAllRescuePlans(query: RescuePlanQuery) {
    const page = Math.max(
      1,
      Math.floor(Number(query.page) || 1)
    );

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(query.limit) || 10))
    );

    const skip = (page - 1) * limit;

    const filter = await this.buildFilter(query);

    const [rescuePlans, total] = await Promise.all([
      RescuePlan.find(filter)
        .populate(
          "emergencyId",
          "reason severity status description"
        )
        .populate(
          "shipmentId",
          "shipmentNumber customerName status priority"
        )
        .populate(
          "affectedTrucks.truckId",
          "truckNumber status currentLocation"
        )
        .populate(
          "assignments.truckId",
          "truckNumber status currentLocation"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      RescuePlan.countDocuments(filter),
    ]);

    return {
      rescuePlans,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get rescue plans by emergency with pagination
  async getRescuePlansByEmergency(
    emergencyId: string,
    query: RescuePlanQuery
  ) {
    if (
      !mongoose.Types.ObjectId.isValid(emergencyId)
    ) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const page = Math.max(
      1,
      Math.floor(Number(query.page) || 1)
    );

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(query.limit) || 10))
    );

    const skip = (page - 1) * limit;

    const searchFilter = await this.buildFilter(query);

    const filter: RescuePlanFilter = {
      ...searchFilter,
      emergencyId,
    };

    const [rescuePlans, total] = await Promise.all([
      RescuePlan.find(filter)
        .populate(
          "affectedTrucks.truckId",
          "truckNumber status currentLocation"
        )
        .populate(
          "assignments.truckId",
          "truckNumber status currentLocation"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      RescuePlan.countDocuments(filter),
    ]);

    return {
      rescuePlans,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export default new RescueQueryService();

<!-- Original message ID: ae3ade25-f781-403e-a44e-384acb9c0d93 -->

### 17. ChatGPT response — 2026-12-20 23:13:29 BDT

তোমার পাঠানো দুইটি ফাইল দেখে বুঝলাম, `rescue.query.service.ts`-এর মূল filtering logic ঠিক আছে।

এখানে দুটি সম্ভাব্য সমস্যা আছে:

1. **Backend Controller:** Query service থেকে `pagination` এবং filtered `rescuePlans` ঠিকভাবে response-এ পাঠানো হচ্ছে কি না, সেটা নিশ্চিত হতে হবে।
2. **Frontend cache:** RTK Query-তে `data` আগের filter-এর result ধরে রাখতে পারে। Filter পরিবর্তনের সময় পুরোনো result দেখাতে পারে। এখানে `currentData` ব্যবহার করা ভালো।

তবে আগে Backend Controller যাচাই করি। কারণ তোমার screenshot-এ `Approved` filter থাকা সত্ত্বেও `Executed` plan দেখা যাচ্ছে, আর total হচ্ছে `0`।

**এবার এই ফাইলটি পাঠাও:**

`apps/api/src/app/modules/rescue/rescue.controller.ts`

বিশেষ করে `getAllRescuePlans` এবং `getRescuePlansByEmergency` অংশসহ পুরো ফাইল পাঠাবে। সেটা দেখে controller ও frontend—দুই দিকের mismatch ঠিক করে দেব।

<!-- Original message ID: 691a624f-13b8-42a3-b257-4e2bdc21c70d -->

### 18. User prompt / input — 2026-12-20 23:14:40 BDT

import {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import RescuePlanService from "./rescue-plan.service";
import RescueExecutionService from "./rescue-execution.service";
import RescueQueryService from "./rescue.query.service";

class RescueController {
  // Generate rescue plan
  generateRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescuePlanService.generateRescuePlan(
          req.body.emergencyId
        );

      res.status(201).json({
        success: true,
        message: result.message,
        data: result.rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Approve rescue plan
  approveRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan =
        await RescuePlanService.approveRescuePlan(
          req.params.id as string,
          req.body.approvedBy
        );

      res.status(200).json({
        success: true,
        message: "Rescue plan approved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Reject rescue plan
  rejectRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan =
        await RescuePlanService.rejectRescuePlan(
          req.params.id as string,
          req.body.rejectedBy,
          req.body.rejectionReason
        );

      res.status(200).json({
        success: true,
        message: "Rescue plan rejected successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Execute approved rescue plan
  executeRescuePlan: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescueExecutionService.executeRescuePlan(
          req.params.id as string,
          req.body.executedBy
        );

      res.status(200).json({
        success: true,
        message: result.message,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all rescue plans with pagination and filters
  getAllRescuePlans: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescueQueryService.getAllRescuePlans({
          page: Number(req.query.page) || 1,
          limit: Number(req.query.limit) || 10,
          search: req.query.search as string | undefined,
          status: req.query.status as string | undefined,
        });

      res.status(200).json({
        success: true,
        message: "Rescue plans retrieved successfully",
        data: result.rescuePlans,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plan by ID
  getRescuePlanById: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rescuePlan =
        await RescuePlanService.getRescuePlanById(
          req.params.id as string
        );

      res.status(200).json({
        success: true,
        message: "Rescue plan retrieved successfully",
        data: rescuePlan,
      });
    } catch (error) {
      next(error);
    }
  };

  // Get rescue plans by emergency ID with pagination
  getRescuePlansByEmergency: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result =
        await RescueQueryService.getRescuePlansByEmergency(
          req.params.emergencyId as string,
          {
            page: Number(req.query.page) || 1,
            limit: Number(req.query.limit) || 10,
            search: req.query.search as string | undefined,
            status: req.query.status as string | undefined,
          }
        );

      res.status(200).json({
        success: true,
        message: "Emergency rescue plans retrieved successfully",
        data: result.rescuePlans,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new RescueController();

<!-- Original message ID: 3e0f9fb1-4fd6-495b-a7bf-5a569ab2d483 -->

### 19. ChatGPT response — 2026-12-20 23:14:55 BDT
