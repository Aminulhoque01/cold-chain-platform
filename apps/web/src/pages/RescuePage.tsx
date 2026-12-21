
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
