
তোমার `rescue.controller.ts` দেখে নিশ্চিত হলাম, এখানে response structure ঠিক আছে। `rescue.query.service.ts`-এও status filter প্রয়োগ করা হচ্ছে।

সমস্যাটা সম্ভবত **RTK Query-এর পুরোনো cached data দেখানো** থেকে হচ্ছে।

তোমার `RescuePage.tsx`-এ `data` ব্যবহার করা হয়েছে। Filter পরিবর্তনের সময় RTK Query আগের query-এর data ধরে রাখতে পারে। ফলে `Approved` select করার পরও পুরোনো `Executed` plan দেখা যাচ্ছে।

### `RescuePage.tsx`-এ পরিবর্তন করো

**১. Query অংশটি replace করো:**

```tsx
const {
  currentData,
  isLoading,
  isFetching,
  error,
  refetch,
} = useGetRescuePlansQuery(queryParams);

const rescuePlans = currentData?.rescuePlans ?? [];
const pagination = currentData?.pagination;

const isInitialOrFilterLoading =
  isLoading || (isFetching && !currentData);

const totalPlans = pagination?.total ?? 0;

const totalPages = Math.max(
  1,
  pagination?.totalPages ??
    Math.ceil(totalPlans / PAGE_LIMIT)
);
```

**২. JSX-এর loading condition পরিবর্তন করো।**

আগের:

```tsx
{isLoading && (
```

পরিবর্তে:

```tsx
{isInitialOrFilterLoading && (
```

আগের:

```tsx
{!isLoading && error && (
```

পরিবর্তে:

```tsx
{!isInitialOrFilterLoading && error && (
```

আগের:

```tsx
{!isLoading && !error && rescuePlans.length === 0 && (
```

পরিবর্তে:

```tsx
{!isInitialOrFilterLoading && !error && rescuePlans.length === 0 && (
```

আগের:

```tsx
{!isLoading && !error && rescuePlans.length > 0 && (
```

পরিবর্তে:

```tsx
{!isInitialOrFilterLoading && !error && rescuePlans.length > 0 && (
```

Background fetching indicator-টিও পরিবর্তন করো:

```tsx
{!isInitialOrFilterLoading && isFetching && (
```

### এরপর কী হওয়ার কথা?

`Approved` filter select করলে শুধু `APPROVED` plan দেখাবে। কোনো Approved plan না থাকলে:

- Total Rescue Plans: `0`
- Empty state: `No rescue plans found`
- Executed plan আর দেখাবে না।

এরপর আবার `All Statuses` select করলে সব plan দেখতে পাবে।

এই পরিবর্তন করে `npm run build` চালাও। তারপর filter test-এর ফলাফল জানাও।

<!-- Original message ID: 42e22acc-44d4-4377-9fcc-dc36bcb1a195 -->

### 20. User prompt / input — 2026-12-20 23:15:50 BDT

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
import type { RescuePlan, RescuePlanStatus } from "../redux/types/rescue.types";
import { useGetRescuePlansQuery } from "../redux/api/rescueApi";
import { formatRescueDate, getRescueApiErrorMessage } from "../utils/rescue.utils";
import CreateRescuePlanModal from "../components/rescue/CreateRescuePlanModal";
import RescuePlanDetailsDrawer from "../components/rescue/RescuePlanDetailsDrawer";

 

 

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
    </div>
  );
};

export default RescuePage;
purotai thik kore codes daow

<!-- Original message ID: debf0c4b-8690-4b8d-a78e-4125383d6aaa -->

### 21. ChatGPT response — 2026-12-20 23:16:06 BDT

তোমার `RescuePage.tsx`-এর পুরো কোড ঠিক করে দিলাম। মূল সমস্যা ছিল `data` ব্যবহার করা। Filter পরিবর্তনের সময় RTK Query আগের query-এর cached data দেখাচ্ছিল।

এখন `currentData` ব্যবহার করেছি। ফলে নতুন filter-এর response না আসা পর্যন্ত আগের filter-এর plan আর দেখাবে না।

**ফাইল:** `apps/web/src/pages/RescuePage.tsx`

আগের সব code মুছে নিচের সম্পূর্ণ code বসাও।

<CodeBlock language="tsx" editable>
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

import type {
  RescuePlan,
  RescuePlanStatus,
} from "../redux/types/rescue.types";

import { useGetRescuePlansQuery } from "../redux/api/rescueApi";

import {
  formatRescueDate,
  getRescueApiErrorMessage,
} from "../utils/rescue.utils";

import CreateRescuePlanModal from "../components/rescue/CreateRescuePlanModal";
import RescuePlanDetailsDrawer from "../components/rescue/RescuePlanDetailsDrawer";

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
  if (plan.requiredPallets <= 0) {
    return 0;
  }

  return Math.min(
    100,
    Math.round(
      (plan.allocatedPallets / plan.requiredPallets) * 100
    )
  );
};

const getEmergencyLabel = (plan: RescuePlan) => {
  const emergency = plan.emergencyId;

  if (typeof emergency === "object" && emergency !== null) {
    return (
      emergency.reason?.replaceAll("_", " ") || "Emergency"
    );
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
  // Pagination and filters
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | RescuePlanStatus>("");

  // Modal and drawer
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [lastGeneratedPlanId, setLastGeneratedPlanId] = useState<
    string | null
  >(null);

  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(
    null
  );

  // API query parameters
  const queryParams = useMemo(
    () => ({
      page,
      limit: PAGE_LIMIT,
      search: search.trim() || undefined,
      status: status || undefined,
    }),
    [page, search, status]
  );

  // IMPORTANT:
  // currentData belongs only to the current query arguments.
  // This prevents previous filter results from appearing temporarily.
  const {
    currentData,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetRescuePlansQuery(queryParams);

  const rescuePlans = currentData?.rescuePlans ?? [];
  const pagination = currentData?.pagination;

  // Loading state for the currently selected query
  const isCurrentQueryLoading =
    isLoading || (isFetching && !currentData);

  const totalPlans = pagination?.total ?? 0;

  const totalPages = Math.max(
    1,
    pagination?.totalPages ??
      Math.ceil(totalPlans / PAGE_LIMIT)
  );

  // Current page statistics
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

  // Search handler
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  // Status filter handler
  const handleStatusChange = (value: string) => {
    setStatus(value as "" | RescuePlanStatus);
    setPage(1);
  };

  // When a plan is generated
  const handleGenerated = (plan: RescuePlan) => {
    setLastGeneratedPlanId(String(plan._id));

    setPage(1);
    setSearch("");
    setStatus("");
  };

  // Close create modal and open generated plan details
  const handleCreateModalClose = () => {
    setIsCreateModalOpen(false);

    if (lastGeneratedPlanId) {
      setSelectedPlanId(lastGeneratedPlanId);
      setLastGeneratedPlanId(null);
    }
  };

  // Refresh current query
  const handleRefresh = () => {
    void refetch();
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">
      {/* =========================================
          PAGE HEADER
      ========================================= */}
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
            Generate and manage emergency shipment rescue plans.
            Review replacement truck assignments, approve plans,
            and execute operational reallocations.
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

      {/* =========================================
          SUMMARY CARDS
      ========================================= */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Plans */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Rescue Plans
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {isCurrentQueryLoading ? "..." : totalPlans}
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

        {/* Proposed */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Proposed
              </p>

              <h2 className="mt-2 text-3xl font-bold text-blue-700">
                {isCurrentQueryLoading ? "..." : pageStats.proposed}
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

        {/* Approved */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Approved
              </p>

              <h2 className="mt-2 text-3xl font-bold text-emerald-700">
                {isCurrentQueryLoading ? "..." : pageStats.approved}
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

        {/* Executed */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Executed
              </p>

              <h2 className="mt-2 text-3xl font-bold text-cyan-700">
                {isCurrentQueryLoading ? "..." : pageStats.executed}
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

      {/* =========================================
          RESCUE PLANS SECTION
      ========================================= */}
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
              {/* Search */}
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

              {/* Status Filter */}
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

        {/* =========================================
            LOADING STATE
        ========================================= */}
        {isCurrentQueryLoading && (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
            <Loader2
              size={30}
              className="animate-spin text-cyan-600"
            />

            <p className="text-sm font-medium text-slate-500">
              Loading rescue plans...
            </p>
          </div>
        )}

        {/* =========================================
            ERROR STATE
        ========================================= */}
        {!isCurrentQueryLoading && !currentData && error && (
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

        {/* =========================================
            EMPTY STATE
        ========================================= */}
        {!isCurrentQueryLoading &&
          currentData &&
          !error &&
          rescuePlans.length === 0 && (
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

        {/* =========================================
            DATA TABLE AND MOBILE CARDS
        ========================================= */}
        {!isCurrentQueryLoading &&
          currentData &&
          !error &&
          rescuePlans.length > 0 && (
            <>
              {/* Desktop Table */}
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
                      const percentage =
                        getAllocationPercentage(plan);

                      return (
                        <tr
                          key={plan._id}
                          className="transition hover:bg-slate-50"
                        >
                          {/* Plan ID */}
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-900">
                              #{getPlanReference(plan).slice(-8)}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              Planner v{plan.plannerVersion}
                            </p>
                          </td>

                          {/* Emergency and Shipment */}
                          <td className="px-5 py-4">
                            <p className="text-sm font-semibold capitalize text-slate-800">
                              {getEmergencyLabel(plan).toLowerCase()}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {getShipmentLabel(plan)}
                            </p>
                          </td>

                          {/* Allocation */}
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
                                style={{
                                  width: `${percentage}%`,
                                }}
                              />
                            </div>

                            {plan.unallocatedPallets > 0 && (
                              <p className="mt-1 text-xs text-amber-600">
                                {plan.unallocatedPallets} unallocated
                              </p>
                            )}
                          </td>

                          {/* Replacement Trucks */}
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
                                ?.map(
                                  (assignment) =>
                                    assignment.truckNumber
                                )
                                .filter(Boolean)
                                .slice(0, 2)
                                .join(", ") || "No assignments"}
                            </p>
                          </td>

                          {/* Status */}
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                                plan.status
                              )}`}
                            >
                              {getStatusLabel(plan.status)}
                            </span>
                          </td>

                          {/* Generated Date */}
                          <td className="px-5 py-4">
                            <p className="text-sm text-slate-700">
                              {formatRescueDate(plan.generatedAt)}
                            </p>
                          </td>

                          {/* Action */}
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
                  const percentage =
                    getAllocationPercentage(plan);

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

                      {/* Allocation */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-500">
                            Allocation
                          </span>

                          <span className="font-semibold text-slate-800">
                            {plan.allocatedPallets}/
                            {plan.requiredPallets} pallets
                          </span>
                        </div>

                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${
                              percentage === 100
                                ? "bg-emerald-500"
                                : "bg-amber-500"
                            }`}
                            style={{
                              width: `${percentage}%`,
                            }}
                          />
                        </div>

                        {plan.unallocatedPallets > 0 && (
                          <p className="mt-1 text-xs text-amber-600">
                            {plan.unallocatedPallets} pallets unallocated
                          </p>
                        )}
                      </div>

                      {/* Information */}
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

                      {/* Footer */}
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

              {/* =========================================
                  PAGINATION
              ========================================= */}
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
                    onClick={() =>
                      setPage((current) =>
                        Math.max(1, current - 1)
                      )
                    }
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

      {/* =========================================
          BACKGROUND FETCH INDICATOR
      ========================================= */}
      {currentData && isFetching && (
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2 size={14} className="animate-spin" />
          Updating rescue plans...
        </div>
      )}

      {/* =========================================
          CREATE RESCUE PLAN MODAL
      ========================================= */}
      {isCreateModalOpen && (
        <CreateRescuePlanModal
          onClose={handleCreateModalClose}
          onGenerated={handleGenerated}
        />
      )}

      {/* =========================================
          RESCUE PLAN DETAILS DRAWER
      ========================================= */}
      {selectedPlanId && (
        <RescuePlanDetailsDrawer
          rescuePlanId={selectedPlanId}
          onClose={() => setSelectedPlanId(null)}
        />
      )}
    </div>
  );
};

export default RescuePage;
</CodeBlock>

### এখন test করো

প্রথমে:

```bash
npm run build
```

এরপর browser-এ গিয়ে:

1. `All Statuses` select করো।
2. `Approved` select করো।
3. `Executed` select করো।
4. আবার `All Statuses` select করো।

এখন selected status-এর বাইরের কোনো plan table-এ আসার কথা নয়। আর নতুন plan generate করলে filter স্বয়ংক্রিয়ভাবে reset হয়ে নতুন plan দেখানোর জন্য প্রস্তুত থাকবে।

<!-- Original message ID: ef7307cd-a9c1-4c47-866b-55b5a1ad1f9b -->

### 22. User prompt / input — 2026-12-20 23:17:52 BDT

docker build korte hobe na?

<!-- Original message ID: 430bed2b-af34-42ca-ba6c-cb739c0f7323 -->

### 23. ChatGPT response — 2026-12-20 23:17:54 BDT

না, এই পরিবর্তনের জন্য Docker build করতে হবে না। কারণ আমরা শুধু **Frontend-এর `RescuePage.tsx`** পরিবর্তন করেছি।

এখন শুধু `apps/web` folder থেকে চালাও:

```bash
npm run build
```

Vite dev server চালু থাকলে browser নিজে থেকেই update হবে।

**Docker rebuild লাগবে তখনই**, যখন Backend-এর কোনো code পরিবর্তন করবে অথবা Docker image-এর মধ্যে থাকা কোনো service rebuild করতে হবে।

<!-- Original message ID: 1d6f42e9-3eea-4cac-83e7-84d2bef2e68f -->

### 24. User prompt / input — 2026-12-20 23:18:23 BDT

backend e to korso...

<!-- Original message ID: f9644796-0a55-4173-bdd9-0b0babfb46dd -->

### 25. ChatGPT response — 2026-12-20 23:18:28 BDT

হ্যাঁ, ঠিক বলেছ। Backend-এও পরিবর্তন করেছি—`rescue.query.service.ts` এবং `rescue.controller.ts`-এ pagination ও status filtering যুক্ত হয়েছে। আগের উত্তরে সেটা বাদ পড়ে গেছে।

তাই এবার **Docker API rebuild করতে হবে।**

Project root `D:\cold-chain-platform` থেকে চালাও:

```bash
docker-compose up -d --build api
```

তারপর container check করো:

```bash
docker-compose ps
```

Backend rebuild শেষ হলে Frontend-এ status filter আবার test করব।

<!-- Original message ID: 10a5119e-cbb4-45a5-b07d-a2bd5465d9d3 -->

### 26. User prompt / input — 2026-12-20 23:19:51 BDT

docker-compose ps
NAME               IMAGE                     COMMAND                  SERVICE   CREATED          STATUS                       PORTS
cold-chain-api     cold-chain-platform-api   "docker-entrypoint.s…"   api       18 seconds ago   Up 13 seconds                0.0.0.0:5000->5000/tcp, [::]:5000->5000/tcp
cold-chain-mongo   mongo:8.0                 "docker-entrypoint.s…"   mongo     3 days ago       Up About an hour (healthy)   0.0.0.0:27017->27017/tcp, [::]:27017->27017/tcp

<!-- Original message ID: 6306d7bc-8d69-438a-97cd-f2e76483a15f -->

### 27. ChatGPT response — 2026-12-20 23:19:54 BDT

<badge color="success">API Running</badge> <badge color="success">MongoDB Healthy</badge>

Docker rebuild সফল হয়েছে। API container `Up` এবং MongoDB `healthy` দেখাচ্ছে। 

এবার এই ধাপগুলো করো:

1. Browser-এ `http://localhost:5173/rescue` খোলো।
2. `Ctrl + Shift + R` দিয়ে hard refresh করো।
3. Status filter থেকে `All Statuses` select করো।
4. এরপর `Approved` select করো।
5. তারপর `Executed` select করো।

**আমাকে জানাও:** এখন কি প্রতিটি filter-এ শুধু সেই status-এর plan দেখাচ্ছে এবং Total ও Pagination সঠিক সংখ্যা দেখাচ্ছে?

<!-- Original message ID: c58155dd-ca09-4440-80eb-05742513ef6a -->

### 28. User prompt / input — 2026-12-20 23:20:34 BDT

ha

<!-- Original message ID: 22eaf8e8-1c0b-4921-bc74-06a6a3b0c7e2 -->

### 29. ChatGPT response — 2026-12-20 23:20:42 BDT

চমৎকার! এখন Status Filter এবং Pagination ঠিকভাবে কাজ করছে।

এবার **Rescue Plan Approval Workflow** test করব।

1. Status filter থেকে `All Statuses` select করো।
2. `PROPOSED` status-এর একটি Rescue Plan খুঁজে `View` ক্লিক করো।
3. `Approve plan` ক্লিক করো।
4. `Approved by` ঘরে dispatcher-এর নাম লিখে `Confirm approval` করো।

<text color="warning" weight="medium" size="sm">এখন Execute করবে না।</text>

Approval সফল হলে Drawer-এর screenshot বা response পাঠাও। এরপর Execution workflow test করব।

<!-- Original message ID: a0848154-0f08-45aa-8048-ee1dbba473ea -->

### 30. User prompt / input — 2026-12-20 23:25:33 BDT

sob gulai je Execute. r akta faild new create korao jasche na karon?

<!-- Original message ID: b0e635b9-d64f-4390-b9e8-36a6f52ef1ae -->

### 31. ChatGPT response — 2026-12-20 23:25:48 BDT

বুঝেছি। এখানে আসলে দুটি আলাদা বিষয় আছে।

### ১. সব Rescue Plan `EXECUTED` কেন?

আগের test-গুলোতে আমরা Rescue Plan approve ও execute করেছি। তাই সেগুলোর বর্তমান status `EXECUTED`।

আমাদের workflow অনুযায়ী:

`PROPOSED → APPROVED → EXECUTED`

একবার `EXECUTED` হলে সেটিকে আবার `PROPOSED` বা `APPROVED` করা যাবে না। এটা সঠিক আচরণ।

### ২. নতুন `FAILED` Rescue Plan তৈরি হচ্ছে না কেন?

আমাদের backend logic অনুযায়ী:

- সব pallet-এর জন্য compatible truck পাওয়া গেলে → `PROPOSED`
- সব pallet allocate করা না গেলে → `FAILED`

অর্থাৎ `FAILED` status হাতে select করে তৈরি করা যায় না। Planner-এর allocation অসম্পূর্ণ হলেই এটি তৈরি হবে।

এছাড়া Generate Modal-এ শুধু এমন Emergency দেখায় যেগুলো:
- Active status-এ আছে।
- সংশ্লিষ্ট Shipment-এর status `DISRUPTED`।

Physical transfer confirm হয়ে গেলে Emergency `RESOLVED` এবং Shipment `IN_TRANSIT` হয়। সেক্ষেত্রে সেটি আর eligible থাকে না।

### এখন একটা বিষয় জানাও

`Generate Rescue Plan` ক্লিক করলে কোন পরিস্থিতি হচ্ছে?

1. **No eligible emergencies** দেখাচ্ছে।
2. Emergency list আসছে, কিন্তু Generate ক্লিক করলে error হচ্ছে।
3. Generate হচ্ছে, কিন্তু সবসময় `PROPOSED` হচ্ছে; `FAILED` হচ্ছে না।

এটা জানলে ঠিক কোন জায়গায় পরিবর্তন দরকার বুঝতে পারব। আমাদের লক্ষ্য হবে একটি বাস্তব `PROPOSED` এবং একটি বাস্তব `FAILED` plan তৈরি করে দুটো workflow-ই পরীক্ষা করা।

<!-- Original message ID: d2e9dfbe-ac4b-480d-8c25-e9917c94369f -->

### 32. User prompt / input — 2026-12-20 23:27:17 BDT

Affected truck TRK-AUDIT-001 is not allocated to this shipment

<!-- Original message ID: d02b5b33-2e9b-45a5-acad-cfe753fa5f41 -->

### 33. ChatGPT response — 2026-12-20 23:27:24 BDT

এই error-এর কারণ পাওয়া গেছে। এটি code bug নয়, বরং Backend-এর সঠিক validation।

**`TRK-AUDIT-001` আগে `SHP-AUDIT-001` shipment-এর allocated truck ছিল।** কিন্তু আগের Rescue Plan Execute করার সময় ওই truck-এর allocation release করে replacement truck-গুলোতে reassignment করা হয়েছে। তাই এখন পুরোনো truck দিয়ে নতুন Emergency তৈরি করতে গেলে Backend reject করছে। 

### এখন কী করবে?

1. **Shipments** page-এ যাও।
2. `SHP-AUDIT-001` খুঁজে Details খোলো।
3. বর্তমানে কোন কোন Truck ওই shipment-এ allocated আছে দেখো।
4. সেখান থেকে একটি বর্তমানে allocated truck নির্বাচন করো।
5. Emergency তৈরির সময় সেই truck-এর সঠিক allocated pallet count দাও।

<text color="warning" weight="medium" size="sm">গুরুত্বপূর্ণ:</text> Affected truck-এর `palletCount` অবশ্যই ওই shipment-এ truckটির allocated pallet count-এর সমান বা কম হতে হবে।

### FAILED Rescue Plan test

একটি valid Emergency তৈরি হওয়ার পর test environment-এ compatible replacement truck-এর available capacity প্রয়োজনের তুলনায় কম রেখে planner চালালে `FAILED` plan তৈরি হওয়ার কথা।

Validation bypass করার প্রয়োজন নেই।

<!-- Original message ID: 04ff0538-4249-45ae-8dcd-ab8590bcad2f -->

### 34. User prompt / input — 2026-12-20 23:32:11 BDT

2. Emergency list আসছে, কিন্তু Generate ক্লিক করলে error হচ্ছে।

<!-- Original message ID: 9e1e18bf-d041-405a-81d7-02ccf520a60f -->

### 35. ChatGPT response — 2026-12-20 23:32:29 BDT

বুঝেছি। আগের দেওয়া error অনুযায়ী সমস্যাটি হলো, Emergency list-এ এমন একটি পুরোনো Emergency দেখাচ্ছে যেটির affected truck আর Shipment-এ allocated নেই।

**কেন এমন হচ্ছে?**

তোমার Rescue Execution workflow-তে:

1. পুরোনো affected truck-এর allocation release হয়।
2. Replacement truck-এ pallet reassign হয়।
3. Emergency `ACTION_REQUIRED` অবস্থায় থাকে।
4. Shipment `DISRUPTED` থাকে, যতক্ষণ না physical transfer confirm করা হয়।

কিন্তু `CreateRescuePlanModal.tsx`-এ eligibility check শুধু Emergency status এবং Shipment status দেখছে। আগের Rescue Plan execute হয়েছে কি না, সেটা দেখছে না।

তাই পুরোনো Emergency-টিও আবার dropdown-এ আসছে। Backend-এর validation ঠিক আছে; frontend-এর filtering অসম্পূর্ণ।

### আমার প্রস্তাব

`CreateRescuePlanModal.tsx` আপডেট করব, যেন:

- আগে থেকেই `PROPOSED` Rescue Plan থাকলে নতুন plan তৈরি করা না যায়।
- `APPROVED` plan থাকলেও নতুন plan তৈরি করা না যায়।
- `EXECUTED` plan থাকলে সেই Emergency আর eligible না হয়।
- `FAILED` বা `REJECTED` হলে প্রয়োজন অনুযায়ী নতুন plan তৈরির সুযোগ থাকে।

এতে একই Emergency-তে duplicate rescue operation হবে না এবং এই ধরনের misleading error কমবে।

**পরবর্তী কাজ: সম্পূর্ণ সংশোধিত `CreateRescuePlanModal.tsx` তৈরি করা।**

<!-- Original message ID: 60c4b524-d9a3-48dc-9098-74394118e29d -->

### 36. User prompt / input — 2026-12-20 23:34:38 BDT

ascha....kivabe ami&#x20;

## Rescue Planner approve and **Proposed**  korte pari? step by step shikhiye daow

<!-- Original message ID: 81dbd420-82db-4e9b-82af-3228a1cac668 -->

### 37. ChatGPT response — 2026-12-20 23:34:50 BDT

অবশ্যই। আমরা একদম শুরু থেকে শিখব—কীভাবে একটি Rescue Plan তৈরি করে `PROPOSED` status-এ আনবে, তারপর সেটি `APPROVED` করবে।

প্রথমে Workflow-টা বুঝে নাও:

<box border radius="lg" padding={3} gap={2}>
  <box background="rgba(59,130,246,0.10)" radius="md" padding={3} align="center">
    **Emergency Created**
    <text color="secondary" size="xs">Shipment becomes DISRUPTED</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box background="rgba(59,130,246,0.10)" radius="md" padding={3} align="center">
    **Rescue Plan Generated**
    <text color="secondary" size="xs">Planner checks truck compatibility and capacity</text>
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box background="rgba(16,185,129,0.12)" radius="md" padding={3} align="center">
    <badge color="success">PROPOSED</badge>
    **Complete allocation found**
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box background="rgba(16,185,129,0.16)" radius="md" padding={3} align="center">
    <badge color="success">APPROVED</badge>
    **Dispatcher approves the plan**
  </box>
  <box align="center">
    <icon name="arrow-down" color="secondary" size="lg"/>
  </box>
  <box background="rgba(139,92,246,0.10)" radius="md" padding={3} align="center">
    **EXECUTED**
    <text color="secondary" size="xs">Database truck allocation is reassigned</text>
  </box>
</box>

## Step 1: সঠিক Shipment নির্বাচন

প্রথমে `Shipments` page-এ যাও।

একটি Shipment খুঁজে বের করো যেটিতে:

- Shipment Cancelled বা Delivered নয়।
- বর্তমানে অন্তত একটি Truck allocated আছে।
- সেই Truck-এর allocation এখনো active আছে।

**বিশেষ সতর্কতা:** `TRK-AUDIT-001` ব্যবহার করবে না, যদি সেটি আর ওই Shipment-এ allocated না থাকে। আগের Rescue Execution-এর কারণে সেটির allocation পরিবর্তিত হয়েছে।

## Step 2: Emergency তৈরি করো

`Emergency Management` page-এ যাও।

`Create Emergency` ক্লিক করো।

এখন:

1. Step 1-এ পাওয়া Shipment select করো।
2. সেই Shipment-এর বর্তমানে allocated Truck select করো।
3. Truck-টির প্রকৃত allocated pallet count থেকে সর্বোচ্চ সেই পরিমাণ affected pallet দাও।
4. Emergency Reason নির্বাচন করো, যেমন `TRUCK_BREAKDOWN`।
5. Severity নির্বাচন করো।
6. Description লিখে Create করো।

Emergency তৈরি হলে Shipment-এর status `DISRUPTED` হবে।

## Step 3: Replacement Truck নিশ্চিত করো

`Trucks` page-এ যাও।

Replacement truck-এর ক্ষেত্রে নিশ্চিত হও:

- Status `AVAILABLE`।
- পর্যাপ্ত available capacity আছে।
- Temperature range Shipment-এর cargo-এর সঙ্গে compatible।
- Route Shipment-এর origin ও destination-এর সঙ্গে compatible।

একাধিক truck প্রয়োজন হলে Planner একাধিক truck-এ pallet ভাগ করে দিতে পারবে।

## Step 4: Rescue Plan Generate করো

<AsyncImage query="enterprise logistics rescue planner dashboard generate rescue plan modal emergency selection" aspectRatio="16:9" width="100%" maxHeight={180}/>

এবার `Rescue Planner` page-এ যাও।

`Generate Rescue Plan` ক্লিক করো।

তোমার নতুন তৈরি করা Emergency select করো।

তারপর `Generate rescue plan` ক্লিক করো।

এখানে দুটি ফলাফল হতে পারে:

<grid columns={2} gap={2}>
  <grid-item>
    <box border radius="lg" padding={3} gap={2}>
      <badge color="success">PROPOSED</badge>
      **এটাই আমাদের লক্ষ্য।**
      <title color="success" size="2xl">5/5</title>
      <text color="secondary" size="xs">সব pallet allocate হয়েছে।</text>
    </box>
  </grid-item>
  <grid-item>
    <box border radius="lg" padding={3} gap={2}>
      <badge color="danger">FAILED</badge>
      **সম্পূর্ণ allocation হয়নি।**
      <title color="danger" size="2xl">3/5</title>
      <text color="secondary" size="xs">২টি pallet unallocated রয়েছে।</text>
    </box>
  </grid-item>
</grid>

মনে রাখবে, `PROPOSED` status হাতে select করা যায় না। Planner যখন সব required pallet-এর জন্য compatible capacity পাবে, তখনই এই status তৈরি করবে।

## Step 5: Proposed Plan Approve করো

<AsyncImage query="enterprise logistics rescue plan details drawer approve plan dispatcher action dashboard" aspectRatio="16:9" width="100%" maxHeight={180}/>

এখন:

1. Rescue Planner-এর table থেকে নতুন `PROPOSED` plan খুঁজে বের করো।
2. `View` ক্লিক করো।
3. Details Drawer-এ replacement truck, pallet count এবং compatibility যাচাই করো।
4. `Approve plan` ক্লিক করো।
5. `Approved by` ঘরে Dispatcher-এর নাম লেখো।
6. `Confirm approval` ক্লিক করো।

সফল হলে status পরিবর্তিত হবে:

<badge color="success" size="lg">APPROVED</badge>

---

## এখন আমরা একসঙ্গে Step 1 থেকে শুরু করি

প্রথমে শুধু `Shipments` page খোলো।

তোমার এমন একটি Shipment খুঁজে বের করো যেটিতে বর্তমানে Truck allocation আছে।

তারপর আমাকে জানাও:

**Shipment Number এবং বর্তমানে allocated Truck Number কী?**

সেগুলো দিয়ে আমরা তোমার existing database-এর সঙ্গে মিল রেখে বাস্তব একটি `PROPOSED` Rescue Plan তৈরি করব। এখন `EXECUTE` করব না; আগে Approval পর্যন্ত শিখব।

<!-- Original message ID: 6c4612c0-db4d-4504-8507-1867940981a7 -->

### 38. User prompt / input — 2026-12-20 23:45:24 BDT

done hoiche...next step

<!-- Original message ID: 7fea58af-7e6b-468a-9aac-3cd7949af4eb -->

### 39. ChatGPT response — 2026-12-20 23:45:28 BDT

চমৎকার! এবার **Step 2: Emergency তৈরি করব।**

### Emergency Management page-এ যাও

1. Sidebar থেকে `Emergency Management` খোলো।
2. `Create Emergency` বাটনে ক্লিক করো।
3. আগের Step-এ যে Shipment পেয়েছ, সেটি select করো।
4. ওই Shipment-এর বর্তমানে allocated Truck select করো।
5. `Affected Pallet Count`-এ Truck-টির প্রকৃত allocated pallet সংখ্যা থেকে বেশি দেবে না।
6. Reason নির্বাচন করো: `TRUCK_BREAKDOWN`।
7. Severity নির্বাচন করো: `HIGH`।
8. Description লেখো:

```text
Truck breakdown reported during shipment transportation. Replacement truck allocation is required to continue the delivery.
```

তারপর `Create Emergency` ক্লিক করো।

<text color="warning" weight="medium" size="sm">সতর্কতা:</text> Emergency তৈরি হলে Shipment-এর status `DISRUPTED` হবে। তাই local assignment test database-এই এই operation করো।

সফল হলে শুধু `done` বলো। এরপর **Step 3: Replacement Truck compatibility ও capacity যাচাই** করব।

<!-- Original message ID: 793a33be-4ff3-4a1b-9971-879e9a0edf01 -->

### 40. User prompt / input — 2026-12-20 23:50:08 BDT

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
ami ei duita pasha pashi rakhte chai

<!-- Original message ID: 2bc5f7d1-60d5-408c-b2d1-9f490418262e -->

### 41. ChatGPT response — 2026-12-20 23:50:09 BDT

দুটো button সব screen size-এ পাশাপাশি রাখতে চাইলে `flex-wrap` সরিয়ে `flex-nowrap` দাও।

```tsx
<div className="flex flex-nowrap items-center gap-2">
  <button
    type="button"
    onClick={handleRefresh}
    disabled={isFetching}
    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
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
    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700"
  >
    <Plus size={17} />
    Generate Rescue Plan
  </button>
</div>
```

**মূল পরিবর্তন:** `flex-wrap` → `flex-nowrap` এবং দুই button-এ `shrink-0`। এতে button দুটি পাশাপাশি থাকবে।

<!-- Original message ID: 337e5e39-6908-4dff-a252-7259d45bc567 -->

### 42. User prompt / input — 2026-12-21 11:17:42 BDT

done

<!-- Original message ID: a4c3fca7-51ed-42a7-8435-c9960935d285 -->

### 43. ChatGPT response — 2026-12-21 11:17:43 BDT

ঠিক আছে। এবার আমরা আগের Rescue Plan workflow-এর Step 2-তে ফিরে যাই।

`Emergency Management` page থেকে নতুন Emergency তৈরি করো। Shipment এবং Truck-এর allocation সঠিকভাবে নির্বাচন করবে।

Emergency তৈরি সফল হলে `done` বলো। এরপর Replacement Truck-এর capacity ও temperature compatibility যাচাই করব।

<!-- Original message ID: 6081ef10-3c24-48db-816f-dd68f5f3bab1 -->

### 44. User prompt / input — 2026-12-21 11:19:06 BDT

done

<!-- Original message ID: c6343dd3-a14c-4767-8897-d6d2086c8748 -->

### 45. ChatGPT response — 2026-12-21 11:19:10 BDT

ভালো! Emergency তৈরি হয়েছে। এবার **Step 3: Replacement Truck যাচাই** করব।

### ৩.১ Trucks Page খোলো

Sidebar থেকে `Trucks` page-এ যাও।

এখন এমন Truck খুঁজবে যেটি:

1. Status: `AVAILABLE`
2. Available capacity আছে।
3. Emergency-তে affected হওয়া Truck নয়।
4. Temperature range Shipment-এর cargo requirement পূরণ করে।
5. Route Shipment-এর Origin ও Destination-এর সঙ্গে compatible।

### ৩.২ Temperature compatibility

উদাহরণ:

| Cargo requirement | Truck-এর temperature range |
|---|---|
| Frozen −20°C | −25°C থেকে −18°C |
| Chilled 2–8°C | 0°C থেকে 10°C |

Truck-এর current temperature-ও Shipment-এর required temperature range-এর মধ্যে থাকতে হবে।

### ৩.৩ Capacity যাচাই

ধরো Emergency-তে ৫টি pallet affected হয়েছে।

Replacement truck-গুলোর available capacity যোগ করে কমপক্ষে ৫ হতে হবে।

একটি Truck-এ না হলে Planner একাধিক Truck ব্যবহার করতে পারবে।

**এখন Trucks page-এ গিয়ে একটি AVAILABLE replacement truck খুঁজে বের করো।**

তার Truck Number, Available Capacity এবং Temperature Range আমাকে জানাও। এরপর Rescue Plan Generate করব।

<!-- Original message ID: b92518b1-a2ec-4180-b978-7747a3a81d97 -->

### 46. User prompt / input — 2026-12-21 11:21:44 BDT

done...next step e amra jete pari

<!-- Original message ID: 938f39f1-5525-4c2e-bc1c-686300f4b39f -->

### 47. ChatGPT response — 2026-12-21 11:21:45 BDT

অবশ্যই। এবার **Step 4: Rescue Plan Generate করে `PROPOSED` status তৈরি করব।**

### ৪.১ Rescue Planner খোলো

Sidebar থেকে `Rescue Planner` page-এ যাও।

`Generate Rescue Plan` বাটনে ক্লিক করো।

### ৪.২ Emergency নির্বাচন করো

Dropdown থেকে এইমাত্র তৈরি করা Emergency select করো।

Emergency details-এ Shipment Number এবং affected truck ঠিক আছে কি না মিলিয়ে নাও।

### ৪.৩ Plan Generate করো

`Generate rescue plan` ক্লিক করো।

সফল হলে Result-এ দেখবে:

- Required Pallets
- Allocated Pallets
- Remaining Pallets
- Recommended Replacement Trucks
- Each truck-এর Score

<box border radius="lg" padding={3} gap={2}>
  **আমাদের কাঙ্ক্ষিত ফলাফল**
  <row justify="between">
    Required Pallets
    **5**
  </row>
  <row justify="between">
    Allocated Pallets
    <text color="success" weight="semibold">5</text>
  </row>
  <row justify="between">
    Remaining Pallets
    <text color="success" weight="semibold">0</text>
  </row>
  <divider color="subtle"/>
  <badge color="success">PROPOSED</badge>
  <text color="secondary" size="xs">সম্পূর্ণ allocation পাওয়া গেলে plan PROPOSED হবে।</text>
</box>

**এখনও Approve করবে না।** আগে Generate করার পর কী result এসেছে এবং status `PROPOSED` হয়েছে কি না আমাকে জানাও।

<!-- Original message ID: d9cd72ab-2953-455b-9af2-eafe8c41f43e -->

### 48. User prompt / input — 2026-12-21 11:22:12 BDT

done

<!-- Original message ID: 3262d210-b61f-46a0-81f4-10ab8c8663b3 -->

### 49. ChatGPT response — 2026-12-21 11:22:13 BDT

চমৎকার! এবার **Step 5: Rescue Plan Approve করব।**

### ৫.১ Generated Plan খুঁজে বের করো

Rescue Planner-এর table-এ এইমাত্র তৈরি করা plan খুঁজে দেখো।

Status অবশ্যই `PROPOSED` হতে হবে।

### ৫.২ Plan Details খোলো

`View` বাটনে ক্লিক করো।

Details Drawer-এ যাচাই করো:

- Required Pallets এবং Allocated Pallets সমান।
- Unallocated Pallets = 0।
- Replacement Truck সঠিক।
- Temperature Compatible = true।
- Route Compatible = true।

### ৫.৩ Approve করো

1. `Approve plan` ক্লিক করো।
2. `Approved by` ঘরে লিখো: `Operations Dispatcher`
3. `Confirm approval` ক্লিক করো।

<badge color="success" size="lg">Expected Status: APPROVED</badge>

**এখন Execute করবে না।**

Approval সফল হলে আমাকে `done` বলো। এরপর Step 6-এ Rescue Execution এবং physical transfer confirmation-এর পার্থক্য শিখব।

<!-- Original message ID: f343c96e-2534-4c11-bc88-aeeead87771f -->

### 50. User prompt / input — 2026-12-21 11:22:26 BDT

done

<!-- Original message ID: 2d391c0b-af04-4a77-9b32-052e2761433c -->

### 51. ChatGPT response — 2026-12-21 11:22:28 BDT

চমৎকার! তোমার Rescue Plan এখন `APPROVED`। এবার **Step 6: Execute Rescue Plan** শিখব।

### ৬.১ Execute করার আগে যাচাই

Rescue Planner থেকে ওই Plan-এর Details Drawer খোলো।

নিশ্চিত করো:

- Status = `APPROVED`
- Allocated Pallets = Required Pallets
- Unallocated Pallets = `0`
- Replacement Truck assignments সঠিক।

### ৬.২ Execute করো

1. `Execute approved plan` ক্লিক করো।
2. `Executed by` ঘরে লেখো:

```text
Operations Dispatcher
```

3. `Execute plan` বাটনে ক্লিক করো।

### ৬.৩ সফল হলে কী হবে?

<box border radius="lg" padding={3} gap={3}>
  <row align="center" justify="between">
    **Rescue Plan**
    <badge color="success">EXECUTED</badge>
  </row>
  <divider color="subtle"/>
  <row align="center" justify="between">
    **Shipment**
    <badge color="warning">DISRUPTED</badge>
  </row>
  <row align="center" justify="between">
    **Emergency**
    <badge color="warning">ACTION_REQUIRED</badge>
  </row>
  <text color="secondary" size="xs">Replacement truck allocation এবং capacity reservation database-এ আপডেট হবে।</text>
</box>

**গুরুত্বপূর্ণ পার্থক্য:**

`Execute` মানে database-এ truck allocation পরিবর্তন হয়েছে। এর অর্থ physical cargo transfer সম্পন্ন হয়েছে, এমন নয়।

### ৬.৪ এরপর কী?

পরের ধাপে Emergency Management থেকে `Confirm Physical Transfer` করতে হবে। সেখানে transfer reference এবং confirmer-এর তথ্য দিতে হবে। বাস্তবে transfer সম্পন্ন না হলে confirmation দেবে না।

এখন Step 6 Execute করে আমাকে `done` বলো অথবা কোনো error এলে সেটি পাঠাও।

<!-- Original message ID: 5466554c-db08-4d6f-888e-441ad4a989cb -->

### 52. User prompt / input — 2026-12-21 11:23:08 BDT

done

<!-- Original message ID: 6ae95f73-901f-4746-a395-6ab9c565b43b -->

### 53. ChatGPT response — 2026-12-21 11:23:11 BDT

চমৎকার! তোমার Rescue Plan সফলভাবে `EXECUTED` হয়েছে। এবার শেষ ধাপ:

## Step 7: Confirm Physical Transfer

এটি Emergency Management-এর মাধ্যমে করতে হবে।

### ৭.১ Emergency খুঁজে বের করো

Sidebar থেকে `Emergency Management` page খোলো।

এইমাত্র যে Emergency দিয়ে Rescue Plan তৈরি করেছিলে, সেটি খুঁজে বের করো।

তার Status হওয়া উচিত:

<badge color="warning">ACTION_REQUIRED</badge>

### ৭.২ Emergency Details খোলো

`View Details` ক্লিক করো।

এখন যাচাই করো:

- Shipment Status = `DISRUPTED`
- Rescue Plan Status = `EXECUTED`
- Replacement truck allocation সঠিক।

### ৭.৩ Physical Transfer Confirmation

Details Drawer-এ `Confirm Physical Transfer` section খুঁজে বের করো।

এখানে প্রয়োজনীয় তথ্য দাও:

| Field | কী দিতে হবে |
|---|---|
| Confirmed By | Operations Dispatcher |
| Transfer Reference | বাস্তব transfer-এর reference |
| Notes | Physical transfer সম্পর্কিত তথ্য |

শুধু বাস্তবে transfer সম্পন্ন হওয়ার পরে confirmation করবে। Local test হলে simulated transfer স্পষ্টভাবে test হিসেবে চিহ্নিত করবে।

**এখন এই ধাপটি সম্পন্ন করো।** তারপর `done` বলো। এরপর পুরো Rescue Workflow-এর final status যাচাই করব।

<!-- Original message ID: fe286368-a1e2-4562-8906-965dbcc3a0e9 -->

### 54. User prompt / input — 2026-12-21 11:25:32 BDT

done

<!-- Original message ID: fe7764c7-7327-4773-9b69-89081c3279aa -->

### 55. ChatGPT response — 2026-12-21 11:25:35 BDT

দারুণ! তোমার সম্পূর্ণ Rescue Planner Workflow শেষ। এবার Final Verification করব।

## Step 8: Final Status Verification

এই তিনটি module-এ গিয়ে status মিলিয়ে দেখো।

<box border radius="lg" padding={3} gap={3}>
  <row align="center" justify="between">
    **1. Rescue Planner**
    <badge color="success">EXECUTED</badge>
  </row>
  <text color="secondary" size="xs">Rescue Plan সফলভাবে execute হয়েছে।</text>
  <divider color="subtle"/>
  <row align="center" justify="between">
    **2. Emergency Management**
    <badge color="success">RESOLVED</badge>
  </row>
  <text color="secondary" size="xs">Physical transfer confirmation সম্পন্ন হয়েছে।</text>
  <divider color="subtle"/>
  <row align="center" justify="between">
    **3. Shipments**
    <badge color="success">IN_TRANSIT</badge>
  </row>
  <text color="secondary" size="xs">Shipment নতুন truck allocation নিয়ে চলাচলের অবস্থায় আছে।</text>
</box>

### অতিরিক্ত যাচাই

`Trucks` page থেকে দেখো:

- পুরোনো affected truck-এর capacity release হয়েছে কি না।
- Replacement truck-এর reserved capacity সঠিক কি না।
- Shipment-এর allocation মোট pallet count-এর সঙ্গে মিলছে কি না।

`Audit Logs` থাকলে সেখানে নিচের events-গুলোও যাচাই করো:

- `SHIPMENT_REASSIGNED`
- `DISPATCHER_OVERRIDE`
- Emergency physical transfer confirmation event

**এখন এই তিনটি final status আমাকে জানাও।** সব ঠিক থাকলে Rescue Planner workflow complete হিসেবে ধরব।

<!-- Original message ID: 3b88c10c-0b92-4ae5-b13b-43cbf9ecf7b6 -->

### 56. User prompt / input — 2026-12-21 11:27:53 BDT

done..akhon amader next fetures niye kaj kora uchit

<!-- Original message ID: 9729536a-a4ef-47f9-be8f-c4f81fb09f26 -->

### 57. ChatGPT response — 2026-12-21 11:28:04 BDT

অবশ্যই। আমাদের Trucks, Shipments, Emergency Management এবং Rescue Planner-এর মূল workflow তৈরি ও test করা হয়েছে। এখন বাকি গুরুত্বপূর্ণ features যোগ করে project-টিকে production-style B2B Cold Chain SaaS Platform-এর পর্যায়ে নিতে হবে।

আমার মতে এখন নিচের priority অনুসরণ করা উচিত।

## Next Feature Roadmap

<box gap={3}>
  <row align=start gap={3}>
    <box size="40px" radius="lg" background="rgba(6,182,212,0.12)" align=center justify=center>
      <icon name="thermometer" color="#0891b2" size="xl"/>
    </box>
    <box flex="1" gap={1}>
      **1. Temperature Monitoring & Alert Engine**
      <badge color="success">Next priority</badge>
      <text color="secondary" size="sm">Live temperature readings, frozen/chilled monitoring, temperature deviation detection, alert history এবং emergency notification।</text>
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={3}>
    <box size="40px" radius="lg" background="rgba(59,130,246,0.10)" align=center justify=center>
      <icon name="map-pinned" color="#2563eb" size="xl"/>
    </box>
    <box flex="1" gap={1}>
      **2. Real-Time Shipment Tracking**
      <text color="secondary" size="sm">Truck location, route progress, shipment tracking timeline, ETA এবং Socket.IO integration।</text>
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={3}>
    <box size="40px" radius="lg" background="rgba(16,185,129,0.10)" align=center justify=center>
      <icon name="layout-dashboard" color="#059669" size="xl"/>
    </box>
    <box flex="1" gap={1}>
      **3. Advanced Operations Dashboard**
      <text color="secondary" size="sm">Total shipments, active trucks, available capacity, temperature alerts, emergency statistics এবং analytics charts।</text>
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={3}>
    <box size="40px" radius="lg" background="rgba(139,92,246,0.10)" align=center justify=center>
      <icon name="history" color="#7c3aed" size="xl"/>
    </box>
    <box flex="1" gap={1}>
      **4. Audit Logs & Activity Timeline**
      <text color="secondary" size="sm">প্রতিটি important operation, dispatcher activity, truck allocation এবং status changes-এর history।</text>
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={3}>
    <box size="40px" radius="lg" background="rgba(245,158,11,0.10)" align=center justify=center>
      <icon name="bell" color="#d97706" size="xl"/>
    </box>
    <box flex="1" gap={1}>
      **5. Notification Center**
      <text color="secondary" size="sm">Emergency alerts, temperature deviation, shipment disruption এবং operational notifications।</text>
    </box>
  </row>
  <divider color="subtle"/>
  <row align=start gap={3}>
    <box size="40px" radius="lg" background="rgba(100,116,139,0.10)" align=center justify=center>
      <icon name="test-tube" color="#64748b" size="xl"/>
    </box>
    <box flex="1" gap={1}>
      **6. Final Testing & Deployment**
      <text color="secondary" size="sm">Integration testing, edge cases, Docker verification, seed data, README এবং final demo preparation।</text>
    </box>
  </row>
</box>

## আমার recommendation: Temperature Monitoring দিয়ে শুরু করি

কারণ Cold Chain Platform-এর সবচেয়ে গুরুত্বপূর্ণ বিষয় হলো cargo নির্দিষ্ট temperature range-এ রাখা।

<grid columns={2} gap={2}>
  <grid-item>
    <AsyncImage query="frozen pharmaceutical cold chain storage temperature monitoring digital sensor" aspectRatio="5:3" width="100%"/>
    **Frozen Cargo**
    <title size="xl" color="#0891b2">−20°C</title>
  </grid-item>
  <grid-item>
    <AsyncImage query="refrigerated pharmaceutical cold chain storage temperature monitoring sensor" aspectRatio="5:3" width="100%"/>
    **Chilled Cargo**
    <title size="xl" color="#0891b2">2–8°C</title>
  </grid-item>
</grid>

এই module-এ আমরা তৈরি করব:

- Temperature Reading API ও MongoDB model
- Temperature threshold validation
- Automatic deviation detection
- Temperature Alert Management
- Temperature history ও chart
- Emergency integration
- Frontend monitoring dashboard

প্রথমে simulated sensor readings ব্যবহার করব, যাতে physical IoT device ছাড়াই assignment demo করা যায়।

**আমরা Backend-first approach অনুসরণ করব:** Interface → Model → Validation → Service → Controller → Routes → Frontend API → UI।

এই feature দিয়েই শুরু করি।

<!-- Original message ID: 8bb24072-a530-4487-b161-83e9d91aec84 -->

### 58. User prompt / input — 2026-12-21 11:28:47 BDT

ok

<!-- Original message ID: cac787e6-98b7-4b9e-8cce-e886378e9dfe -->

### 59. ChatGPT response — 2026-12-21 11:28:54 BDT

তাহলে শুরু করি। এবার **Temperature Monitoring & Alert Engine** তৈরি করব। Backend-first, একটি ফাইল করে এগোব।

## Step 1: Temperature Module Interface

প্রথমে এই folder তৈরি করো:

`apps/api/src/app/modules/temperature`

এর মধ্যে নতুন ফাইল তৈরি করো:

`temperature.interface.ts`

সম্পূর্ণ code:

```ts
import { Document, Types } from "mongoose";

// Temperature reading source
export enum TemperatureReadingSource {
  SIMULATED = "SIMULATED",
  SENSOR = "SENSOR",
  MANUAL = "MANUAL",
}

// Temperature condition
export enum TemperatureCondition {
  NORMAL = "NORMAL",
  BELOW_RANGE = "BELOW_RANGE",
  ABOVE_RANGE = "ABOVE_RANGE",
}

// Temperature reading interface
export interface ITemperatureReading extends Document {
  truckId: Types.ObjectId;
  shipmentId: Types.ObjectId;

  temperatureCelsius: number;

  // Snapshot of shipment's required temperature range
  minAllowedCelsius: number;
  maxAllowedCelsius: number;

  condition: TemperatureCondition;

  source: TemperatureReadingSource;

  sensorId?: string;

  recordedAt: Date;

  createdAt: Date;
  updatedAt: Date;
}
```

**এই interface-এর উদ্দেশ্য:**

- কোন Truck-এর temperature record হয়েছে।
- কোন Shipment-এর জন্য record হয়েছে।
- Temperature কত ছিল।
- Shipment-এর allowed temperature range কত ছিল।
- Temperature স্বাভাবিক নাকি deviation হয়েছে।
- Reading কোথা থেকে এসেছে (simulated, sensor বা manual)।

একটি গুরুত্বপূর্ণ বিষয়: প্রতিটি reading-এর সময়কার temperature threshold সংরক্ষণ করব, যাতে ভবিষ্যতে Shipment-এর requirement পরিবর্তন হলেও পুরোনো monitoring history সঠিক থাকে।

ফাইলটি তৈরি করে `done` বলো। এরপর `temperature.model.ts` তৈরি করব।

<!-- Original message ID: 5b57afaf-1e37-4134-b4d9-91e3b848ee92 -->

### 60. User prompt / input — 2026-12-21 11:51:44 BDT

done

<!-- Original message ID: 54ef1548-afdc-4f6f-9777-0b4396d3c203 -->

### 61. ChatGPT response — 2026-12-21 11:51:47 BDT

এবার তৈরি করব Temperature Reading-এর Mongoose Model।

**ফাইল:** `apps/api/src/app/modules/temperature/temperature.model.ts`

সম্পূর্ণ কোড:

```ts
import { model, Schema } from "mongoose";

import {
  ITemperatureReading,
  TemperatureCondition,
  TemperatureReadingSource,
} from "./temperature.interface";

const temperatureReadingSchema = new Schema<ITemperatureReading>(
  {
    truckId: {
      type: Schema.Types.ObjectId,
      ref: "Truck",
      required: [true, "Truck ID is required"],
      index: true,
    },

    shipmentId: {
      type: Schema.Types.ObjectId,
      ref: "Shipment",
      required: [true, "Shipment ID is required"],
      index: true,
    },

    temperatureCelsius: {
      type: Number,
      required: [true, "Temperature reading is required"],
      validate: {
        validator: (value: number) => Number.isFinite(value),
        message: "Temperature must be a valid finite number",
      },
    },

    minAllowedCelsius: {
      type: Number,
      required: [true, "Minimum allowed temperature is required"],
      validate: {
        validator: (value: number) => Number.isFinite(value),
        message: "Minimum temperature must be a valid finite number",
      },
    },

    maxAllowedCelsius: {
      type: Number,
      required: [true, "Maximum allowed temperature is required"],
      validate: {
        validator: (value: number) => Number.isFinite(value),
        message: "Maximum temperature must be a valid finite number",
      },
    },

    condition: {
      type: String,
      enum: Object.values(TemperatureCondition),
      required: [true, "Temperature condition is required"],
    },

    source: {
      type: String,
      enum: Object.values(TemperatureReadingSource),
      default: TemperatureReadingSource.SIMULATED,
      required: true,
    },

    sensorId: {
      type: String,
      trim: true,
      maxlength: [100, "Sensor ID cannot exceed 100 characters"],
    },

    recordedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Validate temperature range
temperatureReadingSchema.pre("validate", function () {
  if (
    this.minAllowedCelsius !== undefined &&
    this.maxAllowedCelsius !== undefined &&
    this.minAllowedCelsius > this.maxAllowedCelsius
  ) {
    this.invalidate(
      "maxAllowedCelsius",
      "Maximum temperature cannot be lower than minimum temperature"
    );
  }
});

// Query optimization indexes
temperatureReadingSchema.index({
  truckId: 1,
  recordedAt: -1,
});

temperatureReadingSchema.index({
  shipmentId: 1,
  recordedAt: -1,
});

temperatureReadingSchema.index({
  condition: 1,
  recordedAt: -1,
});

const TemperatureReading = model<ITemperatureReading>(
  "TemperatureReading",
  temperatureReadingSchema
);

export default TemperatureReading;
```

**এখানে গুরুত্বপূর্ণ বিষয়:**

- `truckId` ও `shipmentId` দিয়ে reading-এর ownership track হবে।
- `recordedAt` দিয়ে chronological history পাওয়া যাবে।
- Compound indexes দিয়ে truck ও shipment-এর temperature history query দ্রুত করা যাবে।
- Invalid temperature range model level-এ reject হবে।

ফাইলটি তৈরি করে `done` বলো। এরপর `temperature.validation.ts` তৈরি করব।

<!-- Original message ID: 7caed92e-9188-4521-9d79-fe1c97050485 -->

### 62. User prompt / input — 2026-12-21 11:52:26 BDT

done

<!-- Original message ID: 668eb199-bcf5-4288-9bf2-d58746b96d57 -->

### 63. ChatGPT response — 2026-12-21 11:52:33 BDT

এবার তৈরি করব **Temperature Validation**। এখানে Zod দিয়ে API request validate করব।

**ফাইল:** `apps/api/src/app/modules/temperature/temperature.validation.ts`

সম্পূর্ণ কোড:

```ts
import { z } from "zod";

import { TemperatureReadingSource } from "./temperature.interface";

// MongoDB ObjectId validation
const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, {
    message: "Invalid MongoDB ObjectId",
  });

// Temperature reading source
const temperatureSourceSchema = z.enum([
  TemperatureReadingSource.SIMULATED,
  TemperatureReadingSource.SENSOR,
  TemperatureReadingSource.MANUAL,
]);

// Create temperature reading validation
export const createTemperatureReadingSchema = z
  .object({
    truckId: objectIdSchema,

    shipmentId: objectIdSchema,

    temperatureCelsius: z
      .number()
      .finite({
        message: "Temperature must be a valid number",
      }),

    source: temperatureSourceSchema.default(
      TemperatureReadingSource.SIMULATED
    ),

    sensorId: z
      .string()
      .trim()
      .min(2, "Sensor ID must contain at least 2 characters")
      .max(100, "Sensor ID cannot exceed 100 characters")
      .optional(),

    recordedAt: z
      .string()
      .datetime({
        message: "Recorded date must be a valid ISO datetime",
      })
      .optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    // Physical sensor readings must include sensor ID
    if (
      data.source === TemperatureReadingSource.SENSOR &&
      !data.sensorId
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Sensor ID is required for sensor readings",
        path: ["sensorId"],
      });
    }
  });

// Get temperature readings query validation
export const getTemperatureReadingsQuerySchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10),

  truckId: objectIdSchema.optional(),

  shipmentId: objectIdSchema.optional(),

  condition: z
    .enum([
      "NORMAL",
      "BELOW_RANGE",
      "ABOVE_RANGE",
    ])
    .optional(),

  source: temperatureSourceSchema.optional(),

  startDate: z
    .string()
    .datetime()
    .optional(),

  endDate: z
    .string()
    .datetime()
    .optional(),
}).superRefine((data, ctx) => {
  if (
    data.startDate &&
    data.endDate &&
    new Date(data.startDate) > new Date(data.endDate)
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Start date cannot be after end date",
      path: ["startDate"],
    });
  }
});

// Inferred types
export type CreateTemperatureReadingInput = z.infer<
  typeof createTemperatureReadingSchema
>;

export type GetTemperatureReadingsQuery = z.infer<
  typeof getTemperatureReadingsQuerySchema
>;
```

### গুরুত্বপূর্ণ বিষয়

এখানে Client থেকে `minAllowedCelsius`, `maxAllowedCelsius` অথবা `condition` নেওয়া হচ্ছে না।

কারণ Backend নিজে Shipment-এর temperature requirement দেখে এগুলো নির্ধারণ করবে। এতে Client ভুল threshold পাঠিয়ে temperature deviation লুকাতে পারবে না।

এছাড়া pagination সর্বোচ্চ ১০০টি reading পর্যন্ত অনুমোদিত।

ফাইলটি তৈরি করে `done` বলো। এরপর Temperature Service তৈরি করব।

<!-- Original message ID: df5134c5-395a-4ee1-9490-9cfa19249566 -->

### 64. User prompt / input — 2026-12-21 11:53:19 BDT

done

<!-- Original message ID: 0db74848-78bc-417e-9597-9372d53da233 -->

### 65. ChatGPT response — 2026-12-21 11:53:31 BDT

ভালো। এবার তৈরি করব **Temperature Monitoring Service**।

Service তৈরি করার আগে একটি গুরুত্বপূর্ণ বিষয় নিশ্চিত করতে চাই: আমাদের existing Shipment Model-এ temperature requirement কোন property-তে রাখা হয়েছে, সেটি সঠিকভাবে ব্যবহার করতে হবে।

এই ফাইলটির সম্পূর্ণ কোড পাঠাও:

`apps/api/src/app/modules/shipments/shipment.interface.ts`

এরপর তোমার existing structure-এর সঙ্গে মিলিয়ে সম্পূর্ণ `temperature.service.ts` দেব। এতে temperature calculation, normal/deviation detection এবং shipment-truck validation থাকবে।

<!-- Original message ID: e21a12de-740e-4da4-860a-11eb02eb0629 -->

### 66. User prompt / input — 2026-12-21 11:53:57 BDT

import { Document, Types } from "mongoose";

export enum ShipmentStatus {
  PENDING = "PENDING",
  BOOKED = "BOOKED",
  IN_TRANSIT = "IN_TRANSIT",
  DELIVERED = "DELIVERED",
  DISRUPTED = "DISRUPTED",
  CANCELLED = "CANCELLED",
}

export enum ShipmentPriority {
  LOW = "LOW",
  NORMAL = "NORMAL",
  HIGH = "HIGH",
  CRITICAL = "CRITICAL",
}

export interface IShipmentTemperatureRange {
  minCelsius: number;
  maxCelsius: number;
}

export interface IShipmentAllocation {
  truckId: Types.ObjectId;
  truckNumber: string;
  palletCount: number;
}

export interface IShipment extends Document {
  shipmentNumber: string;
  customerName: string;
  cargoType: string;

  palletCount: number;
  allocatedPallets: number;

  requiredTemperatureRange: IShipmentTemperatureRange;

  originHubId: string;
  destinationHubId: string;

  priority: ShipmentPriority;
  status: ShipmentStatus;

  allocations: IShipmentAllocation[];
}

<!-- Original message ID: 30e42a2c-c2cb-40ed-af3a-78ad68a2c38a -->

### 67. ChatGPT response — 2026-12-21 11:54:08 BDT

তোমার `shipment.interface.ts` দেখে বুঝেছি, temperature requirement রাখা হয়েছে:

```ts
shipment.requiredTemperatureRange.minCelsius
shipment.requiredTemperatureRange.maxCelsius
```

এখন এই property ব্যবহার করে `temperature.service.ts` তৈরি করব।

এখানে দুটি প্রধান কাজ থাকবে:

- Temperature reading তৈরি করার আগে Truck-টি Shipment-এর allocated truck কি না যাচাই করা।
- Shipment-এর নিজস্ব temperature range অনুযায়ী `NORMAL`, `BELOW_RANGE` অথবা `ABOVE_RANGE` নির্ধারণ করা।

## Step 4: Temperature Service

ফাইল তৈরি করো:

`apps/api/src/app/modules/temperature/temperature.service.ts`

সম্পূর্ণ কোড:

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import TemperatureReading from "./temperature.model";

import {
  TemperatureCondition,
} from "./temperature.interface";

import {
  CreateTemperatureReadingInput,
  GetTemperatureReadingsQuery,
} from "./temperature.validation";

import Shipment, {
} from "../shipments/shipment.model";

import Truck from "../trucks/truck.model";

import AppError from "../../utils/AppError";

class TemperatureService {
  // Determine temperature condition
  private getTemperatureCondition(
    temperatureCelsius: number,
    minAllowedCelsius: number,
    maxAllowedCelsius: number
  ): TemperatureCondition {
    if (temperatureCelsius < minAllowedCelsius) {
      return TemperatureCondition.BELOW_RANGE;
    }

    if (temperatureCelsius > maxAllowedCelsius) {
      return TemperatureCondition.ABOVE_RANGE;
    }

    return TemperatureCondition.NORMAL;
  }

  // Create temperature reading
  async createTemperatureReading(
    input: CreateTemperatureReadingInput
  ) {
    const {
      truckId,
      shipmentId,
      temperatureCelsius,
      source,
      sensorId,
      recordedAt,
    } = input;

    // Validate ObjectIds
    if (
      !mongoose.Types.ObjectId.isValid(truckId) ||
      !mongoose.Types.ObjectId.isValid(shipmentId)
    ) {
      throw new AppError("Invalid truck or shipment ID", 400);
    }

    // Validate temperature
    if (!Number.isFinite(temperatureCelsius)) {
      throw new AppError(
        "Temperature must be a valid finite number",
        400
      );
    }

    // Find shipment
    const shipment = await Shipment.findById(shipmentId);

    if (!shipment) {
      throw new AppError("Shipment not found", 404);
    }

    // Closed shipments cannot receive new monitoring readings
    if (
      shipment.status === "CANCELLED" ||
      shipment.status === "DELIVERED"
    ) {
      throw new AppError(
        "Temperature readings cannot be added to cancelled or delivered shipments",
        400
      );
    }

    // Validate shipment temperature range
    const minAllowedCelsius =
      shipment.requiredTemperatureRange.minCelsius;

    const maxAllowedCelsius =
      shipment.requiredTemperatureRange.maxCelsius;

    if (
      !Number.isFinite(minAllowedCelsius) ||
      !Number.isFinite(maxAllowedCelsius) ||
      minAllowedCelsius > maxAllowedCelsius
    ) {
      throw new AppError(
        "Shipment has an invalid temperature requirement",
        400
      );
    }

    // Verify truck exists
    const truckExists = await Truck.exists({
      _id: truckId,
    });

    if (!truckExists) {
      throw new AppError("Truck not found", 404);
    }

    // Verify truck is currently allocated to this shipment
    const allocation = shipment.allocations.find(
      (item) => item.truckId.toString() === truckId
    );

    if (!allocation || allocation.palletCount <= 0) {
      throw new AppError(
        "Truck is not currently allocated to this shipment",
        400
      );
    }

    // Determine temperature condition using server-side thresholds
    const condition = this.getTemperatureCondition(
      temperatureCelsius,
      minAllowedCelsius,
      maxAllowedCelsius
    );

    const readingDate = recordedAt
      ? new Date(recordedAt)
      : new Date();

    if (Number.isNaN(readingDate.getTime())) {
      throw new AppError("Invalid temperature reading date", 400);
    }

    // Prevent future-dated readings
    if (readingDate.getTime() > Date.now()) {
      throw new AppError(
        "Temperature reading date cannot be in the future",
        400
      );
    }

    // Save reading
    const reading = await TemperatureReading.create({
      truckId,
      shipmentId,
      temperatureCelsius,
      minAllowedCelsius,
      maxAllowedCelsius,
      condition,
      source,
      sensorId,
      recordedAt: readingDate,
    });

    // Return populated reading
    await reading.populate([
      {
        path: "truckId",
        select: "truckNumber status currentLocation",
      },
      {
        path: "shipmentId",
        select: "shipmentNumber customerName status cargoType",
      },
    ]);

    return {
      reading,
      message:
        condition === TemperatureCondition.NORMAL
          ? "Temperature reading recorded successfully"
          : "Temperature deviation detected",
    };
  }

  // Get temperature readings with pagination and filters
  async getTemperatureReadings(
    query: GetTemperatureReadingsQuery
  ) {
    const page = Math.max(
      1,
      Math.floor(Number(query.page) || 1)
    );

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(query.limit) || 10))
    );

    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};

    // Filter by truck
    if (query.truckId) {
      filter.truckId = query.truckId;
    }

    // Filter by shipment
    if (query.shipmentId) {
      filter.shipmentId = query.shipmentId;
    }

    // Filter by temperature condition
    if (query.condition) {
      filter.condition = query.condition;
    }

    // Filter by reading source
    if (query.source) {
      filter.source = query.source;
    }

    // Filter by date range
    if (query.startDate || query.endDate) {
      filter.recordedAt = {};

      if (query.startDate) {
        filter.recordedAt.$gte = new Date(query.startDate);
      }

      if (query.endDate) {
        filter.recordedAt.$lte = new Date(query.endDate);
      }
    }

    const [readings, total] = await Promise.all([
      TemperatureReading.find(filter)
        .populate(
          "truckId",
          "truckNumber status currentLocation"
        )
        .populate(
          "shipmentId",
          "shipmentNumber customerName status cargoType"
        )
        .sort({
          recordedAt: -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      TemperatureReading.countDocuments(filter),
    ]);

    return {
      readings,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export default new TemperatureService();
</CodeBlock>

### এই Service কীভাবে কাজ করবে?

উদাহরণ হিসেবে একটি Chilled shipment-এর temperature range 2°C থেকে 8°C হলে:

| Reading | Condition |
|---:|---|
| 1°C | BELOW_RANGE |
| 4°C | NORMAL |
| 8°C | NORMAL |
| 10°C | ABOVE_RANGE |

এখানে threshold সবসময় Backend-এর Shipment record থেকে আসবে।

**একটি গুরুত্বপূর্ণ বিষয়:** এই Service এখন temperature reading সংরক্ষণ ও deviation শনাক্ত করবে। পরবর্তী ধাপে আলাদা Temperature Alert Model ও Service তৈরি করে deviation হলে alert history এবং Emergency integration যোগ করব।

ফাইলটি তৈরি করে `done` বলো।

<!-- Original message ID: fbad338c-3c82-49e5-b535-29380f7e3fc9 -->

### 68. User prompt / input — 2026-12-21 11:54:55 BDT

done

<!-- Original message ID: 89d78771-e5f2-4885-94bc-eb3d434ce87c -->

### 69. ChatGPT response — 2026-12-21 11:55:00 BDT

ভালো। এবার তৈরি করব **Temperature Alert Interface**। কোনো Truck-এর temperature allowed range-এর বাইরে গেলে এই Model-এর মাধ্যমে alert সংরক্ষণ করব।

## Step 5: Temperature Alert Interface

নতুন ফাইল তৈরি করো:

`apps/api/src/app/modules/temperature/temperature-alert.interface.ts`

সম্পূর্ণ কোড:

```ts
import { Document, Types } from "mongoose";

import { TemperatureCondition } from "./temperature.interface";

// Temperature alert status
export enum TemperatureAlertStatus {
  OPEN = "OPEN",
  ACKNOWLEDGED = "ACKNOWLEDGED",
  RESOLVED = "RESOLVED",
}

// Temperature alert interface
export interface ITemperatureAlert extends Document {
  readingId: Types.ObjectId;

  truckId: Types.ObjectId;
  shipmentId: Types.ObjectId;

  condition: TemperatureCondition;

  temperatureCelsius: number;

  minAllowedCelsius: number;
  maxAllowedCelsius: number;

  deviationCelsius: number;

  message: string;

  status: TemperatureAlertStatus;

  triggeredAt: Date;

  acknowledgedBy?: string;
  acknowledgedAt?: Date;

  resolvedBy?: string;
  resolvedAt?: Date;
  resolutionNotes?: string;

  createdAt: Date;
  updatedAt: Date;
}
```

### এই Interface-এর workflow

<box border radius="lg" padding={3} gap={3}>
  <row align="center" justify="between">
    **OPEN**
    <badge color="danger">New Alert</badge>
  </row>
  <text color="secondary" size="xs">Temperature deviation শনাক্ত হলে alert তৈরি হবে।</text>
  <divider color="subtle"/>
  <row align="center" justify="between">
    **ACKNOWLEDGED**
    <badge color="warning">Under Review</badge>
  </row>
  <text color="secondary" size="xs">Dispatcher alert দেখেছেন এবং ব্যবস্থা নিচ্ছেন।</text>
  <divider color="subtle"/>
  <row align="center" justify="between">
    **RESOLVED**
    <badge color="success">Resolved</badge>
  </row>
  <text color="secondary" size="xs">সমস্যা সমাধান করে resolution information সংরক্ষণ করা হয়েছে।</text>
</box>

`deviationCelsius` দিয়ে allowed range থেকে কত ডিগ্রি বাইরে গেছে সেটি সংরক্ষণ করব।

ফাইলটি তৈরি করে `done` বলো। এরপর `temperature-alert.model.ts` তৈরি করব।

<!-- Original message ID: e6aac563-1886-4d0a-a6c0-38fc05f362bc -->

### 70. User prompt / input — 2026-12-21 11:55:47 BDT

done

<!-- Original message ID: 92d8d15b-44ad-4bc4-95a7-b082b9fdf76f -->

### 71. ChatGPT response — 2026-12-21 11:55:49 BDT

এবার তৈরি করব **Temperature Alert Mongoose Model**। এই Model-এ প্রতিটি temperature deviation alert MongoDB-তে সংরক্ষণ হবে।

## Step 6: Temperature Alert Model

ফাইল তৈরি করো:

`apps/api/src/app/modules/temperature/temperature-alert.model.ts`

সম্পূর্ণ কোড:

```ts
import { Schema, model } from "mongoose";

import {
  ITemperatureAlert,
  TemperatureAlertStatus,
} from "./temperature-alert.interface";

import { TemperatureCondition } from "./temperature.interface";

const temperatureAlertSchema = new Schema<ITemperatureAlert>(
  {
    readingId: {
      type: Schema.Types.ObjectId,
      ref: "TemperatureReading",
      required: [true, "Temperature reading ID is required"],
      unique: true,
    },

    truckId: {
      type: Schema.Types.ObjectId,
      ref: "Truck",
      required: [true, "Truck ID is required"],
      index: true,
    },

    shipmentId: {
      type: Schema.Types.ObjectId,
      ref: "Shipment",
      required: [true, "Shipment ID is required"],
      index: true,
    },

    condition: {
      type: String,
      enum: [
        TemperatureCondition.BELOW_RANGE,
        TemperatureCondition.ABOVE_RANGE,
      ],
      required: [true, "Temperature deviation condition is required"],
    },

    temperatureCelsius: {
      type: Number,
      required: [true, "Actual temperature is required"],
    },

    minAllowedCelsius: {
      type: Number,
      required: [true, "Minimum allowed temperature is required"],
    },

    maxAllowedCelsius: {
      type: Number,
      required: [true, "Maximum allowed temperature is required"],
    },

    deviationCelsius: {
      type: Number,
      required: [true, "Temperature deviation is required"],
      min: [0.000001, "Deviation must be greater than zero"],
    },

    message: {
      type: String,
      required: [true, "Alert message is required"],
      trim: true,
      maxlength: [500, "Alert message cannot exceed 500 characters"],
    },

    status: {
      type: String,
      enum: Object.values(TemperatureAlertStatus),
      default: TemperatureAlertStatus.OPEN,
      required: true,
      index: true,
    },

    triggeredAt: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },

    acknowledgedBy: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    acknowledgedAt: {
      type: Date,
    },

    resolvedBy: {
      type: String,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    resolvedAt: {
      type: Date,
    },

    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Validate temperature range and deviation consistency
temperatureAlertSchema.pre("validate", function () {
  if (
    this.minAllowedCelsius > this.maxAllowedCelsius
  ) {
    this.invalidate(
      "maxAllowedCelsius",
      "Maximum temperature cannot be lower than minimum temperature"
    );

    return;
  }

  if (this.condition === TemperatureCondition.BELOW_RANGE) {
    if (this.temperatureCelsius >= this.minAllowedCelsius) {
      this.invalidate(
        "temperatureCelsius",
        "Temperature must be below the allowed minimum"
      );

      return;
    }

    const expectedDeviation =
      this.minAllowedCelsius - this.temperatureCelsius;

    if (
      Math.abs(this.deviationCelsius - expectedDeviation) > 0.000001
    ) {
      this.invalidate(
        "deviationCelsius",
        "Deviation does not match the actual temperature difference"
      );
    }
  }

  if (this.condition === TemperatureCondition.ABOVE_RANGE) {
    if (this.temperatureCelsius <= this.maxAllowedCelsius) {
      this.invalidate(
        "temperatureCelsius",
        "Temperature must be above the allowed maximum"
      );

      return;
    }

    const expectedDeviation =
      this.temperatureCelsius - this.maxAllowedCelsius;

    if (
      Math.abs(this.deviationCelsius - expectedDeviation) > 0.000001
    ) {
      this.invalidate(
        "deviationCelsius",
        "Deviation does not match the actual temperature difference"
      );
    }
  }
});

// Query optimization indexes
temperatureAlertSchema.index({
  status: 1,
  triggeredAt: -1,
});

temperatureAlertSchema.index({
  truckId: 1,
  triggeredAt: -1,
});

temperatureAlertSchema.index({
  shipmentId: 1,
  triggeredAt: -1,
});

const TemperatureAlert = model<ITemperatureAlert>(
  "TemperatureAlert",
  temperatureAlertSchema
);

export default TemperatureAlert;
```

### গুরুত্বপূর্ণ বিষয়

- `readingId` unique রাখা হয়েছে, যাতে একটি reading থেকে duplicate alert তৈরি না হয়।
- `status` শুরুতে `OPEN` থাকবে।
- `deviationCelsius` সবসময় positive magnitude হিসেবে সংরক্ষিত হবে।
- Model-level validation দিয়ে alert-এর temperature এবং deviation-এর consistency যাচাই হবে।

ফাইলটি তৈরি করে `done` বলো। এরপর `temperature-alert.validation.ts` তৈরি করব।

<!-- Original message ID: 1e33deb0-83ff-4390-9587-630f1f679e26 -->

### 72. User prompt / input — 2026-12-21 11:56:28 BDT

done

<!-- Original message ID: b2726ce8-ad37-4b0c-953b-3fd617f2c3bc -->

### 73. ChatGPT response — 2026-12-21 11:56:31 BDT

ভালো। এবার তৈরি করব **Temperature Alert Validation**। এখানে Dispatcher কীভাবে alert acknowledge এবং resolve করবে, তার request validation থাকবে।

## Step 7: Temperature Alert Validation

ফাইল তৈরি করো:

`apps/api/src/app/modules/temperature/temperature-alert.validation.ts`

সম্পূর্ণ কোড:

```ts
import { z } from "zod";

import {
  TemperatureAlertStatus,
} from "./temperature-alert.interface";

import {
  TemperatureCondition,
} from "./temperature.interface";

// MongoDB ObjectId validation
const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, {
    message: "Invalid MongoDB ObjectId",
  });

// Alert status validation
const alertStatusSchema = z.enum([
  TemperatureAlertStatus.OPEN,
  TemperatureAlertStatus.ACKNOWLEDGED,
  TemperatureAlertStatus.RESOLVED,
]);

// Acknowledge temperature alert
export const acknowledgeTemperatureAlertSchema = z
  .object({
    acknowledgedBy: z
      .string()
      .trim()
      .min(2, "Dispatcher name must contain at least 2 characters")
      .max(100, "Dispatcher name cannot exceed 100 characters"),
  })
  .strict();

// Resolve temperature alert
export const resolveTemperatureAlertSchema = z
  .object({
    resolvedBy: z
      .string()
      .trim()
      .min(2, "Resolver name must contain at least 2 characters")
      .max(100, "Resolver name cannot exceed 100 characters"),

    resolutionNotes: z
      .string()
      .trim()
      .min(5, "Resolution notes must contain at least 5 characters")
      .max(2000, "Resolution notes cannot exceed 2000 characters"),
  })
  .strict();

// Get temperature alerts query validation
export const getTemperatureAlertsQuerySchema = z
  .object({
    page: z.coerce
      .number()
      .int()
      .min(1)
      .default(1),

    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(100)
      .default(10),

    truckId: objectIdSchema.optional(),

    shipmentId: objectIdSchema.optional(),

    condition: z
      .enum([
        TemperatureCondition.BELOW_RANGE,
        TemperatureCondition.ABOVE_RANGE,
      ])
      .optional(),

    status: alertStatusSchema.optional(),

    startDate: z
      .string()
      .datetime()
      .optional(),

    endDate: z
      .string()
      .datetime()
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.startDate &&
      data.endDate &&
      new Date(data.startDate).getTime() >
        new Date(data.endDate).getTime()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Start date cannot be after end date",
        path: ["startDate"],
      });
    }
  });

// Inferred request types
export type AcknowledgeTemperatureAlertInput = z.infer<
  typeof acknowledgeTemperatureAlertSchema
>;

export type ResolveTemperatureAlertInput = z.infer<
  typeof resolveTemperatureAlertSchema
>;

export type GetTemperatureAlertsQuery = z.infer<
  typeof getTemperatureAlertsQuerySchema
>;
```

### এই Validation কী নিশ্চিত করবে?

| Operation | Required information |
|---|---|
| Acknowledge | Dispatcher name |
| Resolve | Resolver name + resolution notes |
| Get Alerts | Pagination, status, truck, shipment, date filters |

এখানে Client সরাসরি Alert-এর status পরিবর্তন করতে পারবে না। Backend Service নির্ধারণ করবে কখন `OPEN → ACKNOWLEDGED → RESOLVED` হবে।

ফাইলটি তৈরি করে `done` বলো। এরপর `temperature-alert.service.ts` তৈরি করব।

<!-- Original message ID: 1ec16458-517b-43f1-9aef-16fc20fc2907 -->

### 74. User prompt / input — 2026-12-21 11:57:09 BDT

done

<!-- Original message ID: d583692f-f23e-4947-a60e-c359bc4b9222 -->

### 75. ChatGPT response — 2026-12-21 11:57:22 BDT

ভালো। এবার তৈরি করব **Temperature Alert Service**। এখানে alert create, acknowledge, resolve, list এবং details retrieval থাকবে।

একটি গুরুত্বপূর্ণ validation রাখব: Temperature আবার allowed range-এর মধ্যে না ফিরলে alert `RESOLVED` করা যাবে না।

## Step 8: Temperature Alert Service

ফাইল তৈরি করো:

`apps/api/src/app/modules/temperature/temperature-alert.service.ts`

সম্পূর্ণ কোড:

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import TemperatureAlert from "./temperature-alert.model";
import TemperatureReading from "./temperature.model";

import {
  TemperatureCondition,
} from "./temperature.interface";

import {
  TemperatureAlertStatus,
} from "./temperature-alert.interface";

import {
  GetTemperatureAlertsQuery,
  AcknowledgeTemperatureAlertInput,
  ResolveTemperatureAlertInput,
} from "./temperature-alert.validation";

import AppError from "../../utils/AppError";

class TemperatureAlertService {
  // =========================================
  // CREATE ALERT FROM TEMPERATURE READING
  // =========================================
  async createAlertFromReading(reading: any) {
    // Normal readings do not generate alerts
    if (reading.condition === TemperatureCondition.NORMAL) {
      return null;
    }

    // Calculate deviation
    let deviationCelsius = 0;
    let message = "";

    if (reading.condition === TemperatureCondition.BELOW_RANGE) {
      deviationCelsius =
        reading.minAllowedCelsius - reading.temperatureCelsius;

      message = `Temperature is ${deviationCelsius.toFixed(
        2
      )}°C below the allowed minimum. Current: ${
        reading.temperatureCelsius
      }°C, Minimum: ${reading.minAllowedCelsius}°C.`;
    } else if (
      reading.condition === TemperatureCondition.ABOVE_RANGE
    ) {
      deviationCelsius =
        reading.temperatureCelsius - reading.maxAllowedCelsius;

      message = `Temperature is ${deviationCelsius.toFixed(
        2
      )}°C above the allowed maximum. Current: ${
        reading.temperatureCelsius
      }°C, Maximum: ${reading.maxAllowedCelsius}°C.`;
    }

    if (deviationCelsius <= 0) {
      throw new AppError(
        "Invalid temperature deviation calculation",
        400
      );
    }

    // One reading must create only one alert
    try {
      const alert = await TemperatureAlert.findOneAndUpdate(
        {
          readingId: reading._id,
        },
        {
          $setOnInsert: {
            readingId: reading._id,
            truckId: reading.truckId,
            shipmentId: reading.shipmentId,
            condition: reading.condition,
            temperatureCelsius: reading.temperatureCelsius,
            minAllowedCelsius: reading.minAllowedCelsius,
            maxAllowedCelsius: reading.maxAllowedCelsius,
            deviationCelsius,
            message,
            status: TemperatureAlertStatus.OPEN,
            triggeredAt: reading.recordedAt,
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );

      return alert;
    } catch (error: unknown) {
      // Handle a concurrent duplicate creation attempt
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        return TemperatureAlert.findOne({
          readingId: reading._id,
        });
      }

      throw error;
    }
  }

  // =========================================
  // GET ALL TEMPERATURE ALERTS
  // =========================================
  async getTemperatureAlerts(
    query: GetTemperatureAlertsQuery
  ) {
    const page = Math.max(
      1,
      Math.floor(Number(query.page) || 1)
    );

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(query.limit) || 10))
    );

    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};

    // Filter by truck
    if (query.truckId) {
      filter.truckId = query.truckId;
    }

    // Filter by shipment
    if (query.shipmentId) {
      filter.shipmentId = query.shipmentId;
    }

    // Filter by temperature condition
    if (query.condition) {
      filter.condition = query.condition;
    }

    // Filter by alert status
    if (query.status) {
      filter.status = query.status;
    }

    // Filter by date range
    if (query.startDate || query.endDate) {
      filter.triggeredAt = {};

      if (query.startDate) {
        filter.triggeredAt.$gte = new Date(query.startDate);
      }

      if (query.endDate) {
        filter.triggeredAt.$lte = new Date(query.endDate);
      }
    }

    const [alerts, total] = await Promise.all([
      TemperatureAlert.find(filter)
        .populate(
          "readingId",
          "temperatureCelsius condition recordedAt source"
        )
        .populate(
          "truckId",
          "truckNumber status currentLocation"
        )
        .populate(
          "shipmentId",
          "shipmentNumber customerName status cargoType"
        )
        .sort({
          triggeredAt: -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      TemperatureAlert.countDocuments(filter),
    ]);

    return {
      alerts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // =========================================
  // GET SINGLE TEMPERATURE ALERT
  // =========================================
  async getTemperatureAlertById(alertId: string) {
    if (!mongoose.Types.ObjectId.isValid(alertId)) {
      throw new AppError("Invalid temperature alert ID", 400);
    }

    const alert = await TemperatureAlert.findById(alertId)
      .populate(
        "readingId",
        "temperatureCelsius condition recordedAt source"
      )
      .populate(
        "truckId",
        "truckNumber status currentLocation"
      )
      .populate(
        "shipmentId",
        "shipmentNumber customerName status cargoType"
      );

    if (!alert) {
      throw new AppError("Temperature alert not found", 404);
    }

    return alert;
  }

  // =========================================
  // ACKNOWLEDGE TEMPERATURE ALERT
  // =========================================
  async acknowledgeTemperatureAlert(
    alertId: string,
    input: AcknowledgeTemperatureAlertInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(alertId)) {
      throw new AppError("Invalid temperature alert ID", 400);
    }

    const alert = await TemperatureAlert.findOneAndUpdate(
      {
        _id: alertId,
        status: TemperatureAlertStatus.OPEN,
      },
      {
        $set: {
          status: TemperatureAlertStatus.ACKNOWLEDGED,
          acknowledgedBy: input.acknowledgedBy,
          acknowledgedAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!alert) {
      const existingAlert = await TemperatureAlert.findById(alertId);

      if (!existingAlert) {
        throw new AppError("Temperature alert not found", 404);
      }

      throw new AppError(
        `Cannot acknowledge an alert with status ${existingAlert.status}`,
        400
      );
    }

    await alert.populate([
      {
        path: "truckId",
        select: "truckNumber status currentLocation",
      },
      {
        path: "shipmentId",
        select: "shipmentNumber customerName status cargoType",
      },
    ]);

    return alert;
  }

  // =========================================
  // RESOLVE TEMPERATURE ALERT
  // =========================================
  async resolveTemperatureAlert(
    alertId: string,
    input: ResolveTemperatureAlertInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(alertId)) {
      throw new AppError("Invalid temperature alert ID", 400);
    }

    const existingAlert = await TemperatureAlert.findById(alertId);

    if (!existingAlert) {
      throw new AppError("Temperature alert not found", 404);
    }

    // Only acknowledged alerts can be resolved
    if (
      existingAlert.status !== TemperatureAlertStatus.ACKNOWLEDGED
    ) {
      throw new AppError(
        "Only acknowledged temperature alerts can be resolved",
        400
      );
    }

    // Find the latest reading for this truck and shipment
    const latestReading = await TemperatureReading.findOne({
      truckId: existingAlert.truckId,
      shipmentId: existingAlert.shipmentId,
    }).sort({
      recordedAt: -1,
      createdAt: -1,
    });

    if (!latestReading) {
      throw new AppError(
        "No temperature readings found for this alert",
        404
      );
    }

    // Temperature must return within the allowed range
    if (
      latestReading.condition !== TemperatureCondition.NORMAL
    ) {
      throw new AppError(
        "Temperature is still outside the allowed range. A normal temperature reading is required before resolving this alert.",
        400
      );
    }

    // Update alert atomically
    const resolvedAlert = await TemperatureAlert.findOneAndUpdate(
      {
        _id: alertId,
        status: TemperatureAlertStatus.ACKNOWLEDGED,
      },
      {
        $set: {
          status: TemperatureAlertStatus.RESOLVED,
          resolvedBy: input.resolvedBy,
          resolvedAt: new Date(),
          resolutionNotes: input.resolutionNotes,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!resolvedAlert) {
      throw new AppError(
        "Temperature alert status changed. Please refresh and try again.",
        409
      );
    }

    await resolvedAlert.populate([
      {
        path: "truckId",
        select: "truckNumber status currentLocation",
      },
      {
        path: "shipmentId",
        select: "shipmentNumber customerName status cargoType",
      },
    ]);

    return resolvedAlert;
  }
}

export default new TemperatureAlertService();
</CodeBlock>

### এই Service-এর workflow

<box border radius="lg" padding={3} gap={2}>
  <badge color="danger">OPEN</badge>
  Temperature deviation শনাক্ত হয়েছে।
  <divider color="subtle"/>
  <badge color="warning">ACKNOWLEDGED</badge>
  Dispatcher alert গ্রহণ করেছেন।
  <divider color="subtle"/>
  <badge color="success">RESOLVED</badge>
  সর্বশেষ temperature reading স্বাভাবিক এবং resolution note সংরক্ষিত হয়েছে।
</box>

**একটি গুরুত্বপূর্ণ বিষয়:** এখনো এই service-টি Temperature Reading Service-এর সঙ্গে connect করা হয়নি। পরের ধাপে `temperature.service.ts` আপডেট করব, যেন deviation reading তৈরি হলেই স্বয়ংক্রিয়ভাবে alert তৈরি হয়।

ফাইলটি তৈরি করে `done` বলো।

<!-- Original message ID: f1097a1e-668b-4d39-9bb2-bacbb8730da5 -->

### 76. User prompt / input — 2026-12-21 11:58:06 BDT

done

<!-- Original message ID: 839b770f-e13b-4e13-b362-62636ffde484 -->

### 77. ChatGPT response — 2026-12-21 11:58:13 BDT

ভালো। এবার Temperature Reading এবং Alert Service connect করব। ফলে কোনো temperature reading allowed range-এর বাইরে গেলেই স্বয়ংক্রিয়ভাবে Alert তৈরি হবে।

## Step 9: Update Temperature Service

ফাইল:

`apps/api/src/app/modules/temperature/temperature.service.ts`

আগের সম্পূর্ণ code মুছে এই code বসাও।

<CodeBlock language="typescript" editable>
import mongoose from "mongoose";

import TemperatureReading from "./temperature.model";
import TemperatureAlertService from "./temperature-alert.service";

import {
  TemperatureCondition,
} from "./temperature.interface";

import {
  CreateTemperatureReadingInput,
  GetTemperatureReadingsQuery,
} from "./temperature.validation";

import Shipment from "../shipments/shipment.model";
import Truck from "../trucks/truck.model";

import AppError from "../../utils/AppError";

class TemperatureService {
  // =========================================
  // DETERMINE TEMPERATURE CONDITION
  // =========================================
  private getTemperatureCondition(
    temperatureCelsius: number,
    minAllowedCelsius: number,
    maxAllowedCelsius: number
  ): TemperatureCondition {
    if (temperatureCelsius < minAllowedCelsius) {
      return TemperatureCondition.BELOW_RANGE;
    }

    if (temperatureCelsius > maxAllowedCelsius) {
      return TemperatureCondition.ABOVE_RANGE;
    }

    return TemperatureCondition.NORMAL;
  }

  // =========================================
  // CREATE TEMPERATURE READING
  // =========================================
  async createTemperatureReading(
    input: CreateTemperatureReadingInput
  ) {
    const {
      truckId,
      shipmentId,
      temperatureCelsius,
      source,
      sensorId,
      recordedAt,
    } = input;

    // Validate ObjectIds
    if (
      !mongoose.Types.ObjectId.isValid(truckId) ||
      !mongoose.Types.ObjectId.isValid(shipmentId)
    ) {
      throw new AppError(
        "Invalid truck or shipment ID",
        400
      );
    }

    // Validate temperature
    if (!Number.isFinite(temperatureCelsius)) {
      throw new AppError(
        "Temperature must be a valid finite number",
        400
      );
    }

    // Find shipment
    const shipment = await Shipment.findById(shipmentId);

    if (!shipment) {
      throw new AppError("Shipment not found", 404);
    }

    // Reject closed shipments
    if (
      shipment.status === "CANCELLED" ||
      shipment.status === "DELIVERED"
    ) {
      throw new AppError(
        "Temperature readings cannot be added to cancelled or delivered shipments",
        400
      );
    }

    // Get shipment temperature requirements
    const minAllowedCelsius =
      shipment.requiredTemperatureRange.minCelsius;

    const maxAllowedCelsius =
      shipment.requiredTemperatureRange.maxCelsius;

    if (
      !Number.isFinite(minAllowedCelsius) ||
      !Number.isFinite(maxAllowedCelsius) ||
      minAllowedCelsius > maxAllowedCelsius
    ) {
      throw new AppError(
        "Shipment has an invalid temperature requirement",
        400
      );
    }

    // Verify truck exists
    const truckExists = await Truck.exists({
      _id: truckId,
    });

    if (!truckExists) {
      throw new AppError(
        "Truck not found",
        404
      );
    }

    // Verify current truck allocation
    const allocation = shipment.allocations.find(
      (item) => item.truckId.toString() === truckId
    );

    if (!allocation || allocation.palletCount <= 0) {
      throw new AppError(
        "Truck is not currently allocated to this shipment",
        400
      );
    }

    // Determine condition using server-side temperature limits
    const condition = this.getTemperatureCondition(
      temperatureCelsius,
      minAllowedCelsius,
      maxAllowedCelsius
    );

    // Validate reading date
    const readingDate = recordedAt
      ? new Date(recordedAt)
      : new Date();

    if (Number.isNaN(readingDate.getTime())) {
      throw new AppError(
        "Invalid temperature reading date",
        400
      );
    }

    // Prevent future readings
    if (readingDate.getTime() > Date.now()) {
      throw new AppError(
        "Temperature reading date cannot be in the future",
        400
      );
    }

    // Save temperature reading
    const reading = await TemperatureReading.create({
      truckId,
      shipmentId,
      temperatureCelsius,
      minAllowedCelsius,
      maxAllowedCelsius,
      condition,
      source,
      sensorId,
      recordedAt: readingDate,
    });

    // =========================================
    // AUTOMATIC TEMPERATURE ALERT GENERATION
    // =========================================

    // Normal reading returns null.
    // Deviation reading automatically creates an alert.
    const alert =
      await TemperatureAlertService.createAlertFromReading(
        reading
      );

    // Populate reading references
    await reading.populate([
      {
        path: "truckId",
        select: "truckNumber status currentLocation",
      },
      {
        path: "shipmentId",
        select: "shipmentNumber customerName status cargoType",
      },
    ]);

    return {
      reading,
      alert,

      message:
        condition === TemperatureCondition.NORMAL
          ? "Temperature reading recorded successfully"
          : "Temperature deviation detected. Alert created successfully.",
    };
  }

  // =========================================
  // GET TEMPERATURE READINGS
  // =========================================
  async getTemperatureReadings(
    query: GetTemperatureReadingsQuery
  ) {
    const page = Math.max(
      1,
      Math.floor(Number(query.page) || 1)
    );

    const limit = Math.min(
      100,
      Math.max(1, Math.floor(Number(query.limit) || 10))
    );

    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};

    // Filter by truck
    if (query.truckId) {
      filter.truckId = query.truckId;
    }

    // Filter by shipment
    if (query.shipmentId) {
      filter.shipmentId = query.shipmentId;
    }

    // Filter by condition
    if (query.condition) {
      filter.condition = query.condition;
    }

    // Filter by source
    if (query.source) {
      filter.source = query.source;
    }

    // Filter by recorded date
    if (query.startDate || query.endDate) {
      const recordedAt: {
        $gte?: Date;
        $lte?: Date;
      } = {};

      if (query.startDate) {
        recordedAt.$gte = new Date(query.startDate);
      }

      if (query.endDate) {
        recordedAt.$lte = new Date(query.endDate);
      }

      filter.recordedAt = recordedAt;
    }

    const [readings, total] = await Promise.all([
      TemperatureReading.find(filter)
        .populate(
          "truckId",
          "truckNumber status currentLocation"
        )
        .populate(
          "shipmentId",
          "shipmentNumber customerName status cargoType"
        )
        .sort({
          recordedAt: -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(limit),

      TemperatureReading.countDocuments(filter),
    ]);

    return {
      readings,

      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export default new TemperatureService();
</CodeBlock>

### এখন automatic workflow

<box border radius="lg" padding={3} gap={3}>
  <box gap={1}>
    **Temperature Reading**
    <text color="secondary" size="xs">Backend temperature গ্রহণ করে।</text>
  </box>
  <divider color="subtle"/>
  <grid columns={2} gap={2}>
    <grid-item>
      <box background="rgba(16,185,129,0.10)" radius="md" padding={3}>
        <badge color="success">NORMAL</badge>
        <text weight="medium" size="sm">Reading Saved</text>
        <text color="secondary" size="xs">কোনো Alert তৈরি হয় না।</text>
      </box>
    </grid-item>
    <grid-item>
      <box background="rgba(239,68,68,0.10)" radius="md" padding={3}>
        <badge color="danger">DEVIATION</badge>
        <text weight="medium" size="sm">Alert Created</text>
        <text color="secondary" size="xs">Automatic OPEN alert।</text>
      </box>
    </grid-item>
  </grid>
  <divider color="subtle"/>
  **Temperature Alert Management**
  <text color="secondary" size="xs">Dispatcher পরে acknowledge এবং resolve করতে পারবে।</text>
</box>

**পরবর্তী ধাপ:** Temperature Alert Service-এর সঙ্গে Emergency Management integration করব। Temperature deviation detect হলে প্রয়োজন অনুযায়ী Emergency তৈরি করার ব্যবস্থা থাকবে—তবে duplicate emergency প্রতিরোধ করতে হবে।

ফাইলটি বসিয়ে `done` বলো।

<!-- Original message ID: 2c3bec34-2448-4c5f-9745-8882a0c4b1ca -->

### 78. User prompt / input — 2026-12-21 11:58:52 BDT

done

<!-- Original message ID: 0b0c6954-0747-404e-bc3e-eb3b3034544c -->

### 79. ChatGPT response — 2026-12-21 11:58:57 BDT

ভালো। এবার **Temperature Monitoring → Emergency Management Integration** তৈরি করব।

Temperature deviation হলে Backend স্বয়ংক্রিয়ভাবে Emergency তৈরি করবে। তবে একই Shipment ও Truck-এর জন্য প্রতিটি reading-এ নতুন Emergency তৈরি হতে দেব না।

Integration-এর আগে তোমার existing Emergency workflow-এর সঙ্গে মিল রাখতে এই ফাইলটি পাঠাও:

`apps/api/src/app/modules/emergencies/emergency.service.ts`

এটি দেখে আমি সম্পূর্ণ integration code দেব, যাতে:
- `TEMPERATURE_DEVIATION` reason ব্যবহার হয়।
- Affected truck ও pallet count সঠিক থাকে।
- Duplicate active Emergency তৈরি না হয়।
- Shipment স্বয়ংক্রিয়ভাবে `DISRUPTED` হয়।
- Existing audit log workflow বজায় থাকে।

<!-- Original message ID: 629fa86d-df2f-4e9d-a962-f07370c7f9a2 -->

### 80. User prompt / input — 2026-12-21 11:59:37 BDT

import mongoose from "mongoose";

import Emergency from "./emergency.model";
import Shipment from "../shipments/shipment.model";
import RescuePlan from "../rescue/rescue.model";

import {
  EmergencyStatus,
} from "./emergency.interface";

import {
  ShipmentStatus,
} from "../shipments/shipment.interface";

import {
  RescuePlanStatus,
} from "../rescue/rescue.interface";

import {
  CreateEmergencyInput,
  UpdateEmergencyInput,
  ConfirmPhysicalTransferInput,
} from "./emergency.validation";

import AppError from "../../utils/AppError";

import AuditLogService from "../audit-logs/audit-log.service";
import { AuditAction } from "../audit-logs/audit-log.interface";

class EmergencyService {
  // Create emergency report
  async createEmergency(payload: CreateEmergencyInput) {
    const session = await mongoose.startSession();

    try {
      const createdEmergency = await session.withTransaction(async () => {
        const shipment = await Shipment.findById(payload.shipmentId)
          .session(session);

        if (!shipment) {
          throw new AppError("Shipment not found", 404);
        }

        if (
          shipment.status === ShipmentStatus.CANCELLED ||
          shipment.status === ShipmentStatus.DELIVERED
        ) {
          throw new AppError(
            "Cannot report emergency for a cancelled or delivered shipment",
            400
          );
        }

        const validatedAffectedTrucks = payload.affectedTrucks.map(
          (affectedTruck) => {
            const allocation = shipment.allocations.find(
              (item) =>
                item.truckId.toString() === affectedTruck.truckId
            );

            if (!allocation) {
              throw new AppError(
                `Truck ${affectedTruck.truckId} is not allocated to this shipment`,
                400
              );
            }

            if (affectedTruck.palletCount > allocation.palletCount) {
              throw new AppError(
                `Affected pallet count exceeds allocated pallets for truck ${allocation.truckNumber}`,
                400
              );
            }

            return {
              truckId: allocation.truckId,
              truckNumber: allocation.truckNumber,
              palletCount: affectedTruck.palletCount,
            };
          }
        );

        const [emergency] = await Emergency.create(
          [
            {
              ...payload,
              affectedTrucks: validatedAffectedTrucks,
              status: EmergencyStatus.REPORTED,
            },
          ],
          { session }
        );

        shipment.status = ShipmentStatus.DISRUPTED;
        await shipment.save({ session });

        await AuditLogService.createAuditLog(
          {
            action: AuditAction.SHIPMENT_DISRUPTED,
            resourceType: "SHIPMENT",
            resourceId: shipment._id.toString(),
            actor: payload.reportedBy,
            description: `Shipment ${shipment.shipmentNumber} reported as disrupted`,
            metadata: {
              emergencyId: emergency._id.toString(),
              reason: emergency.reason,
              severity: emergency.severity,
              description: emergency.description,
              affectedTrucks: validatedAffectedTrucks.map((truck) => ({
                truckId: truck.truckId.toString(),
                truckNumber: truck.truckNumber,
                palletCount: truck.palletCount,
              })),
            },
          },
          session
        );

        return emergency;
      });

      return createdEmergency;
    } finally {
      await session.endSession();
    }
  }

  // Get all emergencies
  async getAllEmergencies() {
    return Emergency.find()
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .populate("affectedTrucks.truckId", "truckNumber status currentLocation")
      .sort({ createdAt: -1 });
  }

  // Get emergency by ID
  async getEmergencyById(emergencyId: string) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const emergency = await Emergency.findById(emergencyId)
      .populate("shipmentId", "shipmentNumber customerName status priority")
      .populate("affectedTrucks.truckId", "truckNumber status currentLocation");

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    return emergency;
  }

  // Update emergency
  async updateEmergency(
    emergencyId: string,
    payload: UpdateEmergencyInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
      throw new AppError("Emergency not found", 404);
    }

    if (
      emergency.status === EmergencyStatus.RESOLVED ||
      emergency.status === EmergencyStatus.CANCELLED
    ) {
      throw new AppError(
        "Cannot update a resolved or cancelled emergency",
        400
      );
    }

    // Emergency cannot be resolved without physical transfer confirmation
    if (payload.status === EmergencyStatus.RESOLVED) {
      throw new AppError(
        "Use physical transfer confirmation to resolve this emergency",
        400
      );
    }

    Object.assign(emergency, payload);

    await emergency.save();

    return emergency;
  }

  // Confirm physical cargo transfer
  async confirmPhysicalTransfer(
    emergencyId: string,
    payload: ConfirmPhysicalTransferInput
  ) {
    if (!mongoose.Types.ObjectId.isValid(emergencyId)) {
      throw new AppError("Invalid emergency ID", 400);
    }

    const session = await mongoose.startSession();

    try {
      const result = await session.withTransaction(async () => {
        // 1. Find emergency
        const emergency = await Emergency.findById(emergencyId)
          .session(session);

        if (!emergency) {
          throw new AppError("Emergency not found", 404);
        }

