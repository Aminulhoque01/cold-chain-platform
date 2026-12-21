
import { useState } from "react";

import {
  Activity,
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ClipboardList,
  Clock,
  Eye,
  Filter,
  RefreshCw,
  Search,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

import {
  useGetAuditLogsQuery,
  useGetAuditLogsByActionQuery,
  useGetAuditLogsByResourceQuery,
} from "../redux/api/auditLogApi";

import type {
  AuditAction,
  AuditLog,
  GetAuditLogsParams,
} from "../redux/types/auditLog.types";

const PAGE_LIMIT = 10;
const MAX_VISIBLE_PAGES = 5;

// =========================================
// CONSTANTS
// =========================================

const AUDIT_ACTIONS: AuditAction[] = [
  "SHIPMENT_CREATED",
  "SHIPMENT_ALLOCATED",
  "SHIPMENT_DISRUPTED",
  "SHIPMENT_REASSIGNED",
  "SHIPMENT_CANCELLED",
  "SHIPMENT_DELIVERED",
  "TRUCK_CREATED",
  "TRUCK_UPDATED",
  "TRUCK_CAPACITY_RESERVED",
  "TRUCK_CAPACITY_RELEASED",
  "DISPATCHER_OVERRIDE",
];

const RESOURCE_TYPES = [
  "SHIPMENT",
  "TRUCK",
  "RESCUE_PLAN",
  "EMERGENCY",
];

// =========================================
// HELPERS
// =========================================

function formatAction(action: string): string {
  return action
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(date: string): string {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return parsedDate.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getActionStyles(action: AuditAction): string {
  if (
    action.includes("DISRUPTED") ||
    action.includes("CANCELLED")
  ) {
    return "bg-red-50 text-red-700 ring-red-200";
  }

  if (action === "DISPATCHER_OVERRIDE") {
    return "bg-amber-50 text-amber-700 ring-amber-200";
  }

  if (
    action.includes("CREATED") ||
    action.includes("ALLOCATED") ||
    action.includes("DELIVERED") ||
    action.includes("RELEASED")
  ) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }

  return "bg-blue-50 text-blue-700 ring-blue-200";
}

function getResourceStyles(resourceType: string): string {
  switch (resourceType) {
    case "SHIPMENT":
      return "bg-blue-50 text-blue-700";

    case "TRUCK":
      return "bg-violet-50 text-violet-700";

    case "RESCUE_PLAN":
      return "bg-amber-50 text-amber-700";

    case "EMERGENCY":
      return "bg-red-50 text-red-700";

    default:
      return "bg-slate-100 text-slate-700";
  }
}

function getMetadataEntries(
  metadata: Record<string, unknown>
): [string, unknown][] {
  return Object.entries(metadata || {});
}

// =========================================
// ACTION BADGE
// =========================================

function ActionBadge({
  action,
}: {
  action: AuditAction;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${getActionStyles(
        action
      )}`}
    >
      {formatAction(action)}
    </span>
  );
}

// =========================================
// RESOURCE BADGE
// =========================================

function ResourceBadge({
  resourceType,
}: {
  resourceType: string;
}) {
  return (
    <span
      className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${getResourceStyles(
        resourceType
      )}`}
    >
      {resourceType.replace(/_/g, " ")}
    </span>
  );
}

// =========================================
// STAT CARD
// =========================================

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: number | string;
  description: string;
  icon: typeof Activity;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-slate-900">
            {value}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div className={`rounded-lg p-3 ${iconClass}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

// =========================================
// PAGINATION
// =========================================

interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

function Pagination({
  page,
  total,
  limit,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.ceil(total / limit);

  if (total === 0) return null;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  const half = Math.floor(MAX_VISIBLE_PAGES / 2);

  let start = Math.max(1, page - half);
  let end = Math.min(
    totalPages,
    start + MAX_VISIBLE_PAGES - 1
  );

  if (end - start + 1 < MAX_VISIBLE_PAGES) {
    start = Math.max(1, end - MAX_VISIBLE_PAGES + 1);
  }

  const visiblePages = Array.from(
    { length: end - start + 1 },
    (_, index) => start + index
  );

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        Showing{" "}
        <span className="font-semibold text-slate-700">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700">
          {total}
        </span>{" "}
        results
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
          title="First page"
        >
          <ChevronsLeft size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
          <span className="ml-1 hidden sm:inline">
            Previous
          </span>
        </button>

        {visiblePages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={
              page === pageNumber ? "page" : undefined
            }
            className={`${buttonClass} ${
              page === pageNumber
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 text-slate-600 hover:bg-slate-100"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="mr-1 hidden sm:inline">
            Next
          </span>
          <ChevronRight size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(totalPages)}
          title="Last page"
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
}

// =========================================
// AUDIT LOG DETAILS DRAWER
// =========================================

function AuditLogDetailsDrawer({
  log,
  onClose,
}: {
  log: AuditLog;
  onClose: () => void;
}) {
  // Resource-related audit history
  const {
    data: resourceLogs = [],
    isLoading: isResourceLoading,
    isFetching: isResourceFetching,
    refetch: refetchResource,
  } = useGetAuditLogsByResourceQuery({
    resourceType: log.resourceType,
    resourceId: log.resourceId,
  });

  // Same-action audit history
  const {
    data: actionLogs = [],
    isLoading: isActionLoading,
  } = useGetAuditLogsByActionQuery(log.action);

  const metadataEntries = getMetadataEntries(
    log.metadata || {}
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
      <button
        type="button"
        aria-label="Close audit details"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />

      <aside className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-hidden border-l border-slate-200 bg-white shadow-2xl">
        {/* Drawer Header */}

        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <ClipboardList size={21} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Audit Log Details
              </h2>

              <p className="text-xs text-slate-500">
                Complete event information and history
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* Drawer Content */}

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* Main Information */}

          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Event Information
            </h3>

            <div className="space-y-4 rounded-xl border border-slate-200 p-4">
              <div>
                <p className="mb-2 text-xs text-slate-500">
                  Action
                </p>

                <ActionBadge action={log.action} />
              </div>

              <div>
                <p className="mb-1 text-xs text-slate-500">
                  Description
                </p>

                <p className="text-sm font-medium leading-relaxed text-slate-800">
                  {log.description}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs text-slate-500">
                    Resource Type
                  </p>

                  <ResourceBadge
                    resourceType={log.resourceType}
                  />
                </div>

                <div>
                  <p className="mb-1 text-xs text-slate-500">
                    Actor
                  </p>

                  <p className="flex items-center gap-2 text-sm font-medium text-slate-800">
                    <User
                      size={15}
                      className="text-slate-400"
                    />
                    {log.actor}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-1 text-xs text-slate-500">
                  Resource ID
                </p>

                <p className="break-all font-mono text-xs text-slate-700">
                  {log.resourceId}
                </p>
              </div>

              <div>
                <p className="mb-1 text-xs text-slate-500">
                  Audit Log ID
                </p>

                <p className="break-all font-mono text-xs text-slate-700">
                  {log._id}
                </p>
              </div>

              <div>
                <p className="mb-1 text-xs text-slate-500">
                  Created At
                </p>

                <p className="flex items-center gap-2 text-sm text-slate-700">
                  <Clock
                    size={15}
                    className="text-slate-400"
                  />
                  {formatDate(log.createdAt)}
                </p>
              </div>
            </div>
          </section>

          {/* Metadata */}

          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Event Metadata
            </h3>

            {metadataEntries.length === 0 ? (
              <p className="rounded-xl border border-slate-200 p-5 text-center text-sm text-slate-500">
                No metadata available.
              </p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                {metadataEntries.map(([key, value]) => (
                  <div
                    key={key}
                    className="grid grid-cols-1 gap-1 border-b border-slate-100 p-3 last:border-b-0 sm:grid-cols-2"
                  >
                    <p className="break-words text-xs font-semibold text-slate-500">
                      {key.replace(/([A-Z])/g, " $1")}
                    </p>

                    <p className="break-words text-sm text-slate-800">
                      {value === null
                        ? "null"
                        : typeof value === "object"
                          ? JSON.stringify(value, null, 2)
                          : String(value)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Resource History */}

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Related Resource History
              </h3>

              <button
                type="button"
                onClick={() => refetchResource()}
                disabled={isResourceFetching}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50"
              >
                <RefreshCw
                  size={13}
                  className={
                    isResourceFetching ? "animate-spin" : ""
                  }
                />
                Refresh
              </button>
            </div>

            {isResourceLoading ? (
              <p className="py-5 text-center text-sm text-slate-500">
                Loading resource history...
              </p>
            ) : resourceLogs.length === 0 ? (
              <p className="rounded-xl border border-slate-200 p-4 text-center text-sm text-slate-500">
                No related resource history found.
              </p>
            ) : (
              <div className="space-y-3">
                {resourceLogs.map((item) => (
                  <div
                    key={item._id}
                    className="rounded-lg border border-slate-200 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <ActionBadge action={item.action} />

                      <span className="text-xs text-slate-400">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-700">
                      {item.description}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Actor: {item.actor}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Same Action History */}

          <section>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Same Action History
            </h3>

            {isActionLoading ? (
              <p className="py-5 text-center text-sm text-slate-500">
                Loading action history...
              </p>
            ) : actionLogs.length === 0 ? (
              <p className="rounded-xl border border-slate-200 p-4 text-center text-sm text-slate-500">
                No matching action history found.
              </p>
            ) : (
              <div className="rounded-xl border border-slate-200 p-3">
                <p className="mb-2 text-xs text-slate-500">
                  Total matching events: {actionLogs.length}
                </p>

                <div className="space-y-3">
                  {actionLogs.slice(0, 10).map((item) => (
                    <div
                      key={item._id}
                      className="border-b border-slate-100 pb-3 last:border-0 last:pb-0"
                    >
                      <p className="text-sm font-medium text-slate-800">
                        {item.description}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.actor} · {formatDate(item.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Drawer Footer */}

        <div className="border-t border-slate-200 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Close Details
          </button>
        </div>
      </aside>
    </div>
  );
}

// =========================================
// MAIN AUDIT LOGS PAGE
// =========================================

export default function AuditLogsPage() {
  const [appliedFilters, setAppliedFilters] =
    useState<GetAuditLogsParams>({
      page: 1,
      limit: PAGE_LIMIT,
    });

  const [draftFilters, setDraftFilters] = useState({
    action: "",
    resourceType: "",
    actor: "",
    startDate: "",
    endDate: "",
  });

  const [selectedLog, setSelectedLog] =
    useState<AuditLog | null>(null);

  // Main audit logs query
  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGetAuditLogsQuery(appliedFilters);

  const logs = data?.logs ?? [];
  const pagination = data?.pagination;

  const totalLogs = pagination?.total ?? 0;
  const currentPage = pagination?.page ?? 1;
  const totalPages = pagination?.totalPages ?? 0;

  const currentActorCount = new Set(
    logs.map((log) => log.actor)
  ).size;

  // =========================================
  // FILTER HANDLERS
  // =========================================

  const handleApplyFilters = () => {
    const filters: GetAuditLogsParams = {
      page: 1,
      limit: PAGE_LIMIT,
    };

    if (draftFilters.action) {
      filters.action = draftFilters.action as AuditAction;
    }

    if (draftFilters.resourceType) {
      filters.resourceType = draftFilters.resourceType;
    }

    if (draftFilters.actor.trim()) {
      filters.actor = draftFilters.actor.trim();
    }

    if (draftFilters.startDate) {
      filters.startDate = new Date(
        `${draftFilters.startDate}T00:00:00`
      ).toISOString();
    }

    if (draftFilters.endDate) {
      filters.endDate = new Date(
        `${draftFilters.endDate}T23:59:59.999`
      ).toISOString();
    }

    setAppliedFilters(filters);
  };

  const handleResetFilters = () => {
    setDraftFilters({
      action: "",
      resourceType: "",
      actor: "",
      startDate: "",
      endDate: "",
    });

    setAppliedFilters({
      page: 1,
      limit: PAGE_LIMIT,
    });
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages) return;

    setAppliedFilters((previous) => ({
      ...previous,
      page: nextPage,
    }));
  };

  const handleRefresh = () => {
    refetch();
  };

  const hasActiveFilters = Boolean(
    appliedFilters.action ||
      appliedFilters.resourceType ||
      appliedFilters.actor ||
      appliedFilters.startDate ||
      appliedFilters.endDate
  );

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="text-blue-600"
              size={25}
            />

            <h1 className="text-2xl font-bold text-slate-900">
              Audit Logs
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Track system activities, resource changes and user actions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Audit Logs"
          value={totalLogs}
          description="All recorded system activities"
          icon={ClipboardList}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Current Page Records"
          value={logs.length}
          description={`Page ${currentPage} of ${totalPages}`}
          icon={Activity}
          iconClass="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Unique Actors"
          value={currentActorCount}
          description="Actors on the current page"
          icon={User}
          iconClass="bg-violet-50 text-violet-600"
        />
      </div>

      {/* FILTERS */}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <Filter size={19} className="text-blue-600" />

          <h2 className="font-semibold text-slate-900">
            Filter Audit Logs
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {/* Action Filter */}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Action
            </label>

            <select
              value={draftFilters.action}
              onChange={(event) =>
                setDraftFilters((previous) => ({
                  ...previous,
                  action: event.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All Actions</option>

              {AUDIT_ACTIONS.map((action) => (
                <option key={action} value={action}>
                  {formatAction(action)}
                </option>
              ))}
            </select>
          </div>

          {/* Resource Type Filter */}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Resource Type
            </label>

            <select
              value={draftFilters.resourceType}
              onChange={(event) =>
                setDraftFilters((previous) => ({
                  ...previous,
                  resourceType: event.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All Resources</option>

              {RESOURCE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>

          {/* Actor Filter */}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Actor
            </label>

            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={draftFilters.actor}
                onChange={(event) =>
                  setDraftFilters((previous) => ({
                    ...previous,
                    actor: event.target.value,
                  }))
                }
                placeholder="Search actor..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Start Date */}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Start Date
            </label>

            <div className="relative">
              <CalendarDays
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="date"
                value={draftFilters.startDate}
                onChange={(event) =>
                  setDraftFilters((previous) => ({
                    ...previous,
                    startDate: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* End Date */}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              End Date
            </label>

            <div className="relative">
              <CalendarDays
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="date"
                value={draftFilters.endDate}
                min={draftFilters.startDate || undefined}
                onChange={(event) =>
                  setDraftFilters((previous) => ({
                    ...previous,
                    endDate: event.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
        </div>

        {/* Filter Buttons */}

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleApplyFilters}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Search size={16} />
            Apply Filters
          </button>

          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <X size={16} />
            Reset
          </button>

          {hasActiveFilters && (
            <span className="text-xs font-medium text-blue-600">
              Filters applied
            </span>
          )}
        </div>
      </section>

      {/* AUDIT LOG TABLE */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Audit Log History
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Review recorded events and inspect detailed history.
            </p>
          </div>

          <span className="text-sm font-medium text-slate-500">
            Total: {totalLogs}
          </span>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading audit logs...
          </div>
        ) : isError ? (
          <div className="p-10 text-center">
            <AlertCircle
              size={28}
              className="mx-auto mb-2 text-red-500"
            />

            <p className="text-sm text-red-500">
              Failed to load audit logs.
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Try again
            </button>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center">
            <ClipboardList
              size={30}
              className="mx-auto mb-2 text-slate-300"
            />

            <p className="text-sm font-medium text-slate-700">
              No audit logs found.
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Try changing or resetting your filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Action</th>
                    <th className="px-5 py-3">Resource</th>
                    <th className="px-5 py-3">Actor</th>
                    <th className="px-5 py-3">Description</th>
                    <th className="px-5 py-3">Created At</th>
                    <th className="px-5 py-3 text-right">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr
                      key={log._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <ActionBadge action={log.action} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="space-y-1.5">
                          <ResourceBadge
                            resourceType={log.resourceType}
                          />

                          <p className="max-w-40 truncate font-mono text-[11px] text-slate-400">
                            {log.resourceId}
                          </p>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-slate-700">
                          <User
                            size={15}
                            className="shrink-0 text-slate-400"
                          />

                          <span className="max-w-32 truncate">
                            {log.actor}
                          </span>
                        </div>
                      </td>

                      <td className="max-w-xs px-5 py-4">
                        <p className="line-clamp-2 text-slate-600">
                          {log.description}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <Clock
                            size={14}
                            className="shrink-0 text-slate-400"
                          />

                          {formatDate(log.createdAt)}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={currentPage}
              total={totalLogs}
              limit={PAGE_LIMIT}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>

      {/* DETAILS DRAWER */}

      {selectedLog && (
        <AuditLogDetailsDrawer
          log={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}
    </div>
  );
}
