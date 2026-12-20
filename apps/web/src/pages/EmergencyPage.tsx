
import { useEffect, useState, type FormEvent } from "react";

import {
  ShieldAlert,
  Plus,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Truck,
  Package,
  Clock,
  AlertCircle,
   
  LoaderCircle,
  Eye,
  XCircle,
  Activity,
  ClipboardList,
} from "lucide-react";
import type { Emergency, EmergencySeverity, EmergencyStatus } from "../redux/types/emergency.types";
import { useGetEmergenciesQuery, useGetTriageQueueQuery } from "../redux/api/emergencyApi";
import { emergencyReasonLabels, emergencySeverityLabels, emergencySeverityStyles, emergencyStatusLabels, emergencyStatusStyles, formatEmergencyDate, getEmergencyAge, getEmergencyApiErrorMessage,getEmergencyShipmentId } from "../utils/emergency.utils";
import EmergencyDetailsDrawer from "../components/emergencies/EmergencyDetailsDrawer";
import CreateEmergencyModal from "../components/emergencies/CreateEmergencyModal";

 

 

const PAGE_SIZE = 10;

const severityOptions: EmergencySeverity[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
];

const statusOptions: EmergencyStatus[] = [
  "REPORTED",
  "INVESTIGATING",
  "ACTION_REQUIRED",
  "RESOLVED",
  "CANCELLED",
];

const EmergencyPage = () => {
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Search
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  // Filters
  const [statusFilter, setStatusFilter] = useState<
    EmergencyStatus | "ALL"
  >("ALL");

  const [severityFilter, setSeverityFilter] = useState<
    EmergencySeverity | "ALL"
  >("ALL");

  // Modal and drawer
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [selectedEmergencyId, setSelectedEmergencyId] =
    useState<string | null>(null);

  // Server-side list query
  const queryParams = {
    page: currentPage,
    limit: PAGE_SIZE,

    ...(appliedSearch
      ? { search: appliedSearch }
      : {}),

    ...(statusFilter !== "ALL"
      ? { status: statusFilter }
      : {}),

    ...(severityFilter !== "ALL"
      ? { severity: severityFilter }
      : {}),
  };

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetEmergenciesQuery(queryParams);

  // Entire active emergency queue for dashboard metrics
  const {
    data: triageQueue = [],
    isLoading: isTriageLoading,
  } = useGetTriageQueueQuery(undefined, {
    pollingInterval: 30000,
    refetchOnReconnect: true,
  });

  const emergencies = data?.emergencies ?? [];
  const pagination = data?.pagination;

  const totalEmergencies = pagination?.total ?? 0;
  
  
  const totalPages = pagination?.totalPages ?? 0;

  const startItem =
    totalEmergencies === 0
      ? 0
      : (currentPage - 1) * PAGE_SIZE + 1;

  const endItem = Math.min(
    currentPage * PAGE_SIZE,
    totalEmergencies
  );

  // Dashboard metrics
  const activeCount = triageQueue.length;

  const criticalCount = triageQueue.filter(
    (emergency) => emergency.severity === "CRITICAL"
  ).length;

  const actionRequiredCount = triageQueue.filter(
    (emergency) => emergency.status === "ACTION_REQUIRED"
  ).length;

  // Keep the page valid if records are removed externally.
  useEffect(() => {
    if (
      !isLoading &&
      totalPages > 0 &&
      currentPage > totalPages
    ) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, isLoading, totalPages]);

  // Search
  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setAppliedSearch(searchInput.trim());
    setCurrentPage(1);
  };

  // Status filter
  const handleStatusChange = (value: string) => {
    setStatusFilter(value as EmergencyStatus | "ALL");
    setCurrentPage(1);
  };

  // Severity filter
  const handleSeverityChange = (value: string) => {
    setSeverityFilter(value as EmergencySeverity | "ALL");
    setCurrentPage(1);
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatusFilter("ALL");
    setSeverityFilter("ALL");
    setCurrentPage(1);
  };

  // Pagination
  const handlePageChange = (page: number) => {
    if (
      page < 1 ||
      page > totalPages ||
      page === currentPage ||
      isFetching
    ) {
      return;
    }

    setCurrentPage(page);
  };

  const getPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from(
        { length: totalPages },
        (_, index) => index + 1
      );
    }

    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + 4);

    if (end - start < 4) {
      start = Math.max(1, end - 4);
    }

    return Array.from(
      { length: end - start + 1 },
      (_, index) => start + index
    );
  };

  // Open details
  const handleOpenDetails = (emergency: Emergency) => {
    setSelectedEmergencyId(emergency._id);
  };

  // Close details
  const handleCloseDetails = () => {
    setSelectedEmergencyId(null);
  };

  // Filter indicator
  const hasActiveFilters =
    Boolean(appliedSearch) ||
    statusFilter !== "ALL" ||
    severityFilter !== "ALL";

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-red-700">
            <ShieldAlert size={17} />
            Incident operations
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Emergency Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor shipment disruptions, assess incidents and coordinate recovery.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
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
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
          >
            <Plus size={17} />
            Report emergency
          </button>
        </div>
      </section>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total emergencies */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total emergencies
            </p>

            <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
              <ClipboardList size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : totalEmergencies}
        
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Matching current filters
          </p>
        </div>

        {/* Active emergencies */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Active incidents
            </p>

            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <Activity size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isTriageLoading ? "—" : activeCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Excludes resolved and cancelled
          </p>
        </div>

        {/* Critical emergencies */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Critical incidents
            </p>

            <div className="rounded-xl bg-red-50 p-2.5 text-red-700">
              <AlertCircle size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isTriageLoading ? "—" : criticalCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            In active triage queue
          </p>
        </div>

        {/* Action required */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Action required
            </p>

            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
              <ShieldAlert size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isTriageLoading ? "—" : actionRequiredCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Awaiting operational action
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-slate-900">
            Emergency directory
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Search incidents and filter by operational status and severity.
          </p>
        </div>

        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          {/* Search */}
          <form
            onSubmit={handleSearch}
            className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Emergency ID, shipment, truck or description..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <button
              type="submit"
              disabled={isFetching}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Search size={16} />
              Search
            </button>
          </form>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(event) =>
              handleStatusChange(event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
          >
            <option value="ALL">All statuses</option>

            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {emergencyStatusLabels[status]}
              </option>
            ))}
          </select>

          {/* Severity filter */}
          <select
            value={severityFilter}
            onChange={(event) =>
              handleSeverityChange(event.target.value)
            }
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
          >
            <option value="ALL">All severities</option>

            {severityOptions.map((severity) => (
              <option key={severity} value={severity}>
                {emergencySeverityLabels[severity]}
              </option>
            ))}
          </select>

          {/* Reset */}
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <XCircle size={16} />
            Reset
          </button>
        </div>

        {/* Active filter indicators */}
        {hasActiveFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Active filters:</span>

            {appliedSearch && (
              <span className="rounded-full bg-cyan-50 px-3 py-1 font-medium text-cyan-700">
                Search: {appliedSearch}
              </span>
            )}

            {statusFilter !== "ALL" && (
              <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                Status: {emergencyStatusLabels[statusFilter]}
              </span>
            )}

            {severityFilter !== "ALL" && (
              <span className="rounded-full bg-red-50 px-3 py-1 font-medium text-red-700">
                Severity: {emergencySeverityLabels[severityFilter]}
              </span>
            )}
          </div>
        )}
      </section>

      {/* Emergency table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-900">
              Reported emergencies
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing up to {PAGE_SIZE} emergencies per page
            </p>
          </div>

          {isFetching && !isLoading && (
            <span className="inline-flex items-center gap-2 text-xs font-medium text-cyan-700">
              <LoaderCircle
                size={14}
                className="animate-spin"
              />
              Updating records...
            </span>
          )}
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle
              size={32}
              className="animate-spin text-cyan-600"
            />

            <p className="text-sm text-slate-500">
              Loading emergency records...
            </p>
          </div>
        )}

        {/* Error state */}
        {isError && !isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <AlertCircle
              size={36}
              className="text-red-500"
            />

            <h3 className="mt-3 font-semibold text-slate-900">
              Failed to load emergencies
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              {getEmergencyApiErrorMessage(error)}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !isError && emergencies.length === 0 && (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
              <ShieldAlert size={32} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No emergencies found
            </h3>

            <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
              {hasActiveFilters
                ? "No emergency records match your search or selected filters. Try changing the filters."
                : "No emergency reports are available. New incidents will appear here when reported."}
            </p>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                <Plus size={16} />
                Report emergency
              </button>
            )}
          </div>
        )}

        {/* Data table */}
        {!isLoading && !isError && emergencies.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4">Emergency</th>
                    <th className="px-5 py-4">Shipment</th>
                    <th className="px-5 py-4">Severity</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Affected cargo</th>
                    <th className="px-5 py-4">Reported</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {emergencies.map((emergency) => {
                    const shipment =
                      typeof emergency.shipmentId === "string"
                        ? null
                        : emergency.shipmentId;

                    const totalAffectedPallets =
                      emergency.affectedTrucks.reduce(
                        (total, truck) =>
                          total + truck.palletCount,
                        0
                      );

                    return (
                      <tr
                        key={emergency._id}
                        className="transition hover:bg-slate-50/80"
                      >
                        {/* Emergency */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                              <ShieldAlert size={19} />
                            </div>

                            <div className="max-w-52">
                              <p className="text-sm font-semibold text-slate-900">
                                {emergencyReasonLabels[emergency.reason]}
                              </p>

                              <p className="mt-1 truncate text-xs text-slate-400">
                                ID: {emergency._id.slice(-8)}
                              </p>

                              <p className="mt-1 max-w-48 truncate text-xs text-slate-500">
                                {emergency.description}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Shipment */}
                        <td className="px-5 py-4">
                        {shipment ? (
                            <>
                            <p className="text-sm font-semibold text-slate-900">
                                {shipment.shipmentNumber}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                {shipment.customerName}
                            </p>

                            <p className="mt-1 text-[11px] text-slate-400">
                                {shipment.priority} priority
                            </p>
                            </>
                        ) : (
                            <p className="font-mono text-xs text-slate-500">
                            {getEmergencyShipmentId(emergency.shipmentId)}
                            </p>
                        )}
                        </td>

                        {/* Severity */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                              emergencySeverityStyles[emergency.severity]
                            }`}
                          >
                            {emergencySeverityLabels[emergency.severity]}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                              emergencyStatusStyles[emergency.status]
                            }`}
                          >
                            {emergencyStatusLabels[emergency.status]}
                          </span>
                        </td>

                        {/* Affected cargo */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                            <Truck
                              size={15}
                              className="text-slate-400"
                            />

                            {emergency.affectedTrucks.length}
                            {" trucks"}
                          </div>

                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Package size={13} />
                            {totalAffectedPallets} pallets
                          </p>
                        </td>

                        {/* Reported */}
                        <td className="px-5 py-4">
                          <p className="text-xs font-semibold text-slate-800">
                            {formatEmergencyDate(emergency.createdAt)}
                          </p>

                          <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                            <Clock size={12} />
                            {getEmergencyAge(emergency.createdAt)}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-400">
                            By {emergency.reportedBy}
                          </p>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenDetails(emergency)
                              }
                              title="View emergency details"
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
                            >
                              <Eye size={15} />
                              Details
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-800">
                  {startItem}–{endItem}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-800">
                  {totalEmergencies}
                </span>{" "}
                emergencies
              </p>

              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  title="First page"
                  disabled={currentPage === 1 || isFetching}
                  onClick={() => handlePageChange(1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronsLeft size={16} />
                </button>

                <button
                  type="button"
                  title="Previous page"
                  disabled={currentPage === 1 || isFetching}
                  onClick={() =>
                    handlePageChange(currentPage - 1)
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                </button>

                {getPageNumbers().map((page) => (
                  <button
                    key={page}
                    type="button"
                    disabled={isFetching}
                    onClick={() => handlePageChange(page)}
                    className={`min-w-9 rounded-lg px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      currentPage === page
                        ? "bg-cyan-700 text-white shadow-sm"
                        : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  title="Next page"
                  disabled={
                    currentPage >= totalPages || isFetching
                  }
                  onClick={() =>
                    handlePageChange(currentPage + 1)
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={16} />
                </button>

                <button
                  type="button"
                  title="Last page"
                  disabled={
                    currentPage >= totalPages || isFetching
                  }
                  onClick={() =>
                    handlePageChange(totalPages)
                  }
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronsRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Create emergency modal */}
      {isCreateModalOpen && (
        <CreateEmergencyModal
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

      {/* Emergency details drawer */}
      {selectedEmergencyId && (
        <EmergencyDetailsDrawer
          emergencyId={selectedEmergencyId}
          onClose={handleCloseDetails}
        />
      )}
    </div>
  );
};

export default EmergencyPage;
