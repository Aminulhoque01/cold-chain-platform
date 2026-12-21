
import { useEffect, useMemo, useState, type FormEvent } from "react";

import {
  AlertCircle,
  ArrowDownUp,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CirclePlus,
  Filter,
  LoaderCircle,
  Package,
  RefreshCw,
  Search,
  Truck,
  X,
} from "lucide-react";

import { useGetShipmentsQuery } from "../redux/api/shipmentApi";

import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
  GetShipmentsParams,
} from "../redux/types/shipment.types";

import ShipmentFormModal from "../components/shipments/ShipmentFormModal";
import ShipmentDetailsDrawer from "../components/shipments/ShipmentDetailsDrawer";

import {
  formatDate,
  getApiErrorMessage,
  priorityStyles,
  shipmentStatusStyles,
} from "../utils/shipment.utils";

const PAGE_SIZE = 10;
const MAX_VISIBLE_PAGES = 5;

type StatusFilter = "ALL" | ShipmentStatus;
type PriorityFilter = "ALL" | ShipmentPriority;

const statusFilters: StatusFilter[] = [
  "ALL",
  "PENDING",
  "BOOKED",
  "IN_TRANSIT",
  "DISRUPTED",
  "DELIVERED",
  "CANCELLED",
];

// =========================================
// STATUS BADGE
// =========================================

function StatusBadge({
  status,
}: {
  status: ShipmentStatus;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1.5 text-[10px] font-bold ring-1 ring-inset ${shipmentStatusStyles[status]}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

// =========================================
// PRIORITY BADGE
// =========================================

function PriorityBadge({
  priority,
}: {
  priority: ShipmentPriority;
}) {
  return (
    <span
      className={`inline-flex rounded-lg px-2.5 py-1.5 text-[10px] font-bold ${priorityStyles[priority]}`}
    >
      {priority}
    </span>
  );
}

// =========================================
// METRIC CARD
// =========================================

function MetricCard({
  title,
  value,
  icon: Icon,
  color,
  description,
}: {
  title: string;
  value: number;
  icon: typeof Package;
  color: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-500">
          {title}
        </p>

        <div className={`rounded-xl p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </p>

      <p className="mt-1 text-[10px] text-slate-400">
        {description}
      </p>
    </div>
  );
}

// =========================================
// SHIPMENT TABLE ROW
// =========================================

function ShipmentTableRow({
  shipment,
  onSelect,
}: {
  shipment: Shipment;
  onSelect: (id: string) => void;
}) {
  const allocationPercentage =
    shipment.palletCount > 0
      ? Math.min(
          100,
          (shipment.allocatedPallets / shipment.palletCount) * 100
        )
      : 0;

  return (
    <tr
      className="group cursor-pointer border-b border-slate-100 transition hover:bg-slate-50/80 last:border-b-0"
      onClick={() => onSelect(shipment._id)}
    >
      {/* Shipment */}

      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition group-hover:bg-cyan-50 group-hover:text-cyan-700">
            <Package size={19} />
          </div>

          <div className="min-w-0">
            <p className="whitespace-nowrap text-xs font-bold text-slate-900">
              {shipment.shipmentNumber}
            </p>

            <p className="mt-1 max-w-[180px] truncate text-[10px] text-slate-400">
              {shipment.customerName}
            </p>
          </div>
        </div>
      </td>

      {/* Cargo */}

      <td className="px-5 py-4">
        <p className="whitespace-nowrap text-xs font-semibold text-slate-700">
          {shipment.cargoType}
        </p>

        <p className="mt-1 text-[10px] text-slate-400">
          {shipment.palletCount} pallets
        </p>
      </td>

      {/* Route */}

      <td className="px-5 py-4">
        <div className="flex min-w-[175px] items-center gap-2">
          <span className="max-w-[76px] truncate text-[10px] font-semibold text-slate-700">
            {shipment.originHubId}
          </span>

          <ArrowDownUp
            size={13}
            className="shrink-0 text-slate-300"
          />

          <span className="max-w-[76px] truncate text-[10px] font-semibold text-slate-700">
            {shipment.destinationHubId}
          </span>
        </div>
      </td>

      {/* Allocation */}

      <td className="px-5 py-4">
        <div className="min-w-[105px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">
              {shipment.allocatedPallets}/{shipment.palletCount}
            </span>

            <span className="text-[10px] text-slate-400">
              pallets
            </span>
          </div>

          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-cyan-500 transition-all"
              style={{
                width: `${allocationPercentage}%`,
              }}
            />
          </div>
        </div>
      </td>

      {/* Priority */}

      <td className="px-5 py-4">
        <PriorityBadge priority={shipment.priority} />
      </td>

      {/* Status */}

      <td className="px-5 py-4">
        <StatusBadge status={shipment.status} />
      </td>

      {/* Date */}

      <td className="px-5 py-4">
        <div className="flex items-center gap-1.5 whitespace-nowrap text-[10px] text-slate-500">
          <CalendarDays
            size={13}
            className="text-slate-400"
          />

          {shipment.createdAt
            ? formatDate(shipment.createdAt)
            : "N/A"}
        </div>
      </td>

      {/* View */}

      <td className="px-5 py-4 text-right">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onSelect(shipment._id);
          }}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-800"
        >
          View

          <ChevronRight
            size={13}
            className="ml-1 inline"
          />
        </button>
      </td>
    </tr>
  );
}

// =========================================
// PAGINATION
// =========================================

function Pagination({
  page,
  totalPages,
  total,
  limit,
  isFetching,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  isFetching: boolean;
  onPageChange: (page: number) => void;
}) {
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
    <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <p className="text-[11px] text-slate-400">
        Showing{" "}
        <span className="font-semibold text-slate-700">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700">
          {total}
        </span>{" "}
        shipments
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        {/* First page */}

        <button
          type="button"
          title="First page"
          disabled={page <= 1 || isFetching}
          onClick={() => onPageChange(1)}
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-50`}
        >
          <ChevronsLeft size={16} />
        </button>

        {/* Previous page */}

        <button
          type="button"
          title="Previous page"
          disabled={page <= 1 || isFetching}
          onClick={() => onPageChange(page - 1)}
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-50`}
        >
          <ChevronLeft size={16} />

          <span className="ml-1 hidden sm:inline">
            Previous
          </span>
        </button>

        {/* Page numbers */}

        {visiblePages.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            disabled={isFetching}
            onClick={() => onPageChange(pageNumber)}
            aria-current={
              page === pageNumber ? "page" : undefined
            }
            className={`${buttonClass} ${
              page === pageNumber
                ? "border-cyan-700 bg-cyan-700 text-white shadow-sm"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        {/* Next page */}

        <button
          type="button"
          title="Next page"
          disabled={page >= totalPages || isFetching}
          onClick={() => onPageChange(page + 1)}
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-50`}
        >
          <span className="mr-1 hidden sm:inline">
            Next
          </span>

          <ChevronRight size={16} />
        </button>

        {/* Last page */}

        <button
          type="button"
          title="Last page"
          disabled={page >= totalPages || isFetching}
          onClick={() => onPageChange(totalPages)}
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-50`}
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
}

// =========================================
// MAIN SHIPMENT PAGE
// =========================================

export default function ShipmentPage() {
  // =========================================
  // STATE
  // =========================================

  const [currentPage, setCurrentPage] = useState(1);

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>("ALL");

  const [createModalOpen, setCreateModalOpen] =
    useState(false);

  const [selectedShipmentId, setSelectedShipmentId] =
    useState<string | null>(null);

  // =========================================
  // QUERY PARAMETERS
  // =========================================

  const queryParams = useMemo<GetShipmentsParams>(
    () => ({
      page: currentPage,
      limit: PAGE_SIZE,

      ...(appliedSearch
        ? { search: appliedSearch }
        : {}),

      ...(statusFilter !== "ALL"
        ? { status: statusFilter }
        : {}),

      ...(priorityFilter !== "ALL"
        ? { priority: priorityFilter }
        : {}),
    }),
    [
      currentPage,
      appliedSearch,
      statusFilter,
      priorityFilter,
    ]
  );

  // =========================================
  // SHIPMENT API QUERY
  // =========================================

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetShipmentsQuery(queryParams);

  // Backend response
  const shipments = data?.shipments ?? [];

  const pagination = data?.pagination;

  const totalShipments = pagination?.total ?? 0;

  const totalPages = pagination?.totalPages ?? 0;

  // =========================================
  // METRICS
  // =========================================

  // These status counts represent the currently
  // loaded page, while total represents all matches.

  const metrics = useMemo(() => {
    return {
      total: totalShipments,

      pending: shipments.filter(
        (item) => item.status === "PENDING"
      ).length,

      active: shipments.filter(
        (item) =>
          item.status === "BOOKED" ||
          item.status === "IN_TRANSIT"
      ).length,

      disrupted: shipments.filter(
        (item) => item.status === "DISRUPTED"
      ).length,
    };
  }, [shipments, totalShipments]);

  // =========================================
  // KEEP PAGE VALID
  // =========================================

  useEffect(() => {
    if (
      !isLoading &&
      totalPages > 0 &&
      currentPage > totalPages
    ) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, isLoading, totalPages]);

  // =========================================
  // SEARCH HANDLER
  // =========================================

  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setAppliedSearch(searchInput.trim());
    setCurrentPage(1);
  };

  // =========================================
  // STATUS FILTER
  // =========================================

  const handleStatusChange = (status: StatusFilter) => {
    setStatusFilter(status);
    setCurrentPage(1);
  };

  // =========================================
  // PRIORITY FILTER
  // =========================================

  const handlePriorityChange = (
    priority: PriorityFilter
  ) => {
    setPriorityFilter(priority);
    setCurrentPage(1);
  };

  // =========================================
  // CLEAR FILTERS
  // =========================================

  const clearFilters = () => {
    setSearchInput("");
    setAppliedSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    Boolean(appliedSearch) ||
    statusFilter !== "ALL" ||
    priorityFilter !== "ALL";

  // =========================================
  // REFRESH
  // =========================================

  const handleRefresh = () => {
    void refetch();
  };

  // =========================================
  // PAGINATION HANDLER
  // =========================================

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

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="mx-auto max-w-[1500px] space-y-7">
      {/* ===================================== */}
      {/* PAGE HEADING */}
      {/* ===================================== */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />

            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-700">
              Operations / Shipments
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Shipment Management
          </h1>

          <p className="mt-2 text-xs leading-5 text-slate-500 sm:text-sm">
            Manage cargo bookings, pallet allocation and
            shipment lifecycle operations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={isFetching ? "animate-spin" : ""}
            />

            Refresh
          </button>

          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0e7490] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-900/10 transition hover:-translate-y-0.5 hover:bg-[#155e75]"
          >
            <CirclePlus size={16} />
            Create shipment
          </button>
        </div>
      </section>

      {/* ===================================== */}
      {/* METRIC CARDS */}
      {/* ===================================== */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total shipments"
          value={metrics.total}
          icon={Package}
          color="bg-blue-50 text-blue-700"
          description="Total matching backend records"
        />

        <MetricCard
          title="Pending bookings"
          value={metrics.pending}
          icon={CalendarDays}
          color="bg-amber-50 text-amber-700"
          description="On current page"
        />

        <MetricCard
          title="Active shipments"
          value={metrics.active}
          icon={Truck}
          color="bg-cyan-50 text-cyan-700"
          description="Booked and in-transit on current page"
        />

        <MetricCard
          title="Disrupted shipments"
          value={metrics.disrupted}
          icon={AlertCircle}
          color="bg-red-50 text-red-700"
          description="On current page"
        />
      </section>

      {/* ===================================== */}
      {/* MAIN SHIPMENT TABLE */}
      {/* ===================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Table heading */}

        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              All shipments
            </h2>

            <p className="mt-1 text-[11px] text-slate-400">
              Showing {shipments.length} of {totalShipments} matching records
            </p>
          </div>

          {/* Search */}

          <form
            onSubmit={handleSearch}
            className="flex w-full gap-2 sm:max-w-[390px]"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={searchInput}
                onChange={(event) =>
                  setSearchInput(event.target.value)
                }
                placeholder="Search shipments, customers..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-xs outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
              />
            </div>

            <button
              type="submit"
              disabled={isFetching}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e7490] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#155e75] disabled:opacity-50"
            >
              <Search size={15} />
              <span className="hidden sm:inline">
                Search
              </span>
            </button>
          </form>
        </div>

        {/* Status tabs */}

        <div className="custom-scrollbar flex items-center gap-1 overflow-x-auto border-b border-slate-100 px-4 py-3 sm:px-6">
          {statusFilters.map((status) => {
            const active = statusFilter === status;

            return (
              <button
                key={status}
                type="button"
                onClick={() => handleStatusChange(status)}
                disabled={isFetching}
                className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-[10px] font-bold transition disabled:opacity-50 ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {status === "ALL"
                  ? "All shipments"
                  : status.replace(/_/g, " ")}
              </button>
            );
          })}
        </div>

        {/* Advanced filters */}

        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Filter size={15} />
            Advanced filters
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              disabled={isFetching}
              onChange={(event) =>
                handlePriorityChange(
                  event.target.value as PriorityFilter
                )
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11px] font-semibold text-slate-600 outline-none focus:border-cyan-500 disabled:opacity-50"
            >
              <option value="ALL">All priorities</option>
              <option value="LOW">Low priority</option>
              <option value="NORMAL">Normal priority</option>
              <option value="HIGH">High priority</option>
              <option value="CRITICAL">Critical priority</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                disabled={isFetching}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2.5 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
              >
                <X size={13} />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Updating indicator */}

        {isFetching && !isLoading && (
          <div className="flex items-center gap-2 border-b border-slate-100 bg-cyan-50/50 px-5 py-2.5 text-[10px] font-semibold text-cyan-700">
            <LoaderCircle
              size={13}
              className="animate-spin"
            />
            Updating shipment records...
          </div>
        )}

        {/* ================================= */}
        {/* LOADING */}
        {/* ================================= */}

        {isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-slate-500">
            <LoaderCircle
              size={27}
              className="animate-spin text-cyan-700"
            />

            <p className="text-xs font-medium">
              Loading shipment records...
            </p>
          </div>
        )}

        {/* ================================= */}
        {/* API ERROR */}
        {/* ================================= */}

        {isError && !isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
            <div className="rounded-2xl bg-red-50 p-4 text-red-600">
              <AlertCircle size={25} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-slate-900">
              Unable to load shipments
            </h3>

            <p className="mt-2 max-w-md text-xs leading-5 text-slate-500">
              {getApiErrorMessage(error)}
            </p>

            <button
              type="button"
              onClick={handleRefresh}
              className="mt-5 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white hover:bg-slate-700"
            >
              Try again
            </button>
          </div>
        )}

        {/* ================================= */}
        {/* EMPTY STATE */}
        {/* ================================= */}

        {!isLoading &&
          !isError &&
          shipments.length === 0 && (
            <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
              <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
                <Package size={27} />
              </div>

              <h3 className="mt-4 text-sm font-bold text-slate-900">
                {hasActiveFilters
                  ? "No matching shipments"
                  : "No shipments found"}
              </h3>

              <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
                {hasActiveFilters
                  ? "Try another search term or change your filters."
                  : "Create your first shipment to start managing cold-chain cargo."}
              </p>

              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-xl border border-slate-200 px-5 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-5 py-3 text-xs font-bold text-white"
                >
                  <CirclePlus size={15} />
                  Create shipment
                </button>
              )}
            </div>
          )}

        {/* ================================= */}
        {/* SHIPMENT TABLE */}
        {/* ================================= */}

        {!isLoading && !isError && shipments.length > 0 && (
          <>
            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full min-w-[1050px] border-collapse text-left">
                <thead className="bg-slate-50/80">
                  <tr>
                    {[
                      "Shipment",
                      "Cargo",
                      "Route",
                      "Allocation",
                      "Priority",
                      "Status",
                      "Created",
                      "Action",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {shipments.map((shipment) => (
                    <ShipmentTableRow
                      key={shipment._id}
                      shipment={shipment}
                      onSelect={setSelectedShipmentId}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}

            <Pagination
              page={currentPage}
              totalPages={totalPages}
              total={totalShipments}
              limit={PAGE_SIZE}
              isFetching={isFetching}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>

      {/* ===================================== */}
      {/* MODALS */}
      {/* ===================================== */}

      {createModalOpen && (
        <ShipmentFormModal
          onClose={() => setCreateModalOpen(false)}
        />
      )}

      {selectedShipmentId && (
        <ShipmentDetailsDrawer
          shipmentId={selectedShipmentId}
          onClose={() => setSelectedShipmentId(null)}
        />
      )}
    </div>
  );
}
