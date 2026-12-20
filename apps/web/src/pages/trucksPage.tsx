
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Truck as TruckIcon,
  Plus,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MapPin,
  Thermometer,
  Package,
  Eye,
  Pencil,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import type {
  Truck,
  TruckStatus,
} from "../redux/types/truck.types";

import { useGetTrucksQuery } from "../redux/api/truckApi";

import TruckFormModal from "../components/trucks/TruckFormModal";
import TruckDetailsDrawer from "../components/trucks/TruckDetailsDrawer";

const PAGE_SIZE = 10;

const statusStyles: Record<TruckStatus, string> = {
  AVAILABLE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  IN_TRANSIT: "bg-blue-50 text-blue-700 ring-blue-200",
  MAINTENANCE: "bg-amber-50 text-amber-700 ring-amber-200",
  DISABLED: "bg-red-50 text-red-700 ring-red-200",
};

const TruckPage = () => {
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Filters
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  // Modal and drawer
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTruck, setSelectedTruck] = useState<Truck | null>(null);
  const [detailsTruckId, setDetailsTruckId] = useState<string | null>(null);

  // API query parameters
  const queryParams = {
    page: currentPage,
    limit: PAGE_SIZE,

    ...(statusFilter !== "ALL"
      ? { status: statusFilter as TruckStatus }
      : {}),

    ...(appliedSearch
      ? { search: appliedSearch }
      : {}),
  };

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetTrucksQuery(queryParams);

  const trucks = data?.trucks ?? [];
  const pagination = data?.pagination;

  const totalTrucks = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 0;

  const startItem =
    totalTrucks === 0
      ? 0
      : (currentPage - 1) * PAGE_SIZE + 1;

  const endItem = Math.min(
    currentPage * PAGE_SIZE,
    totalTrucks
  );

  // Current page summary counts
  const availableCount = trucks.filter(
    (truck) => truck.status === "AVAILABLE"
  ).length;

  const inTransitCount = trucks.filter(
    (truck) => truck.status === "IN_TRANSIT"
  ).length;

  const maintenanceCount = trucks.filter(
    (truck) => truck.status === "MAINTENANCE"
  ).length;

  // Search submission
  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setAppliedSearch(searchInput.trim());
    setCurrentPage(1);
  };

  // Status filter
  const handleStatusChange = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setStatusFilter("ALL");
    setSearchInput("");
    setAppliedSearch("");
    setCurrentPage(1);
  };

  // Open edit modal
  const handleEditTruck = (truck: Truck) => {
    setDetailsTruckId(null);
    setSelectedTruck(truck);
    setIsFormOpen(true);
  };

  // Open create modal
  const handleCreateTruck = () => {
    setSelectedTruck(null);
    setIsFormOpen(true);
  };

  // Close create/edit modal
  const handleFormClose = () => {
    setIsFormOpen(false);
    setSelectedTruck(null);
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

  // API error message
  const getErrorMessage = (err: unknown): string => {
    if (
      typeof err === "object" &&
      err !== null &&
      "data" in err
    ) {
      const response = err.data;

      if (
        typeof response === "object" &&
        response !== null &&
        "message" in response &&
        typeof response.message === "string"
      ) {
        return response.message;
      }
    }

    return "Unable to retrieve truck information. Please check your API connection.";
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-cyan-700">
            <TruckIcon size={17} />
            Fleet operations
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Truck Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor fleet capacity, temperature, routes and availability.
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
            onClick={handleCreateTruck}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
          >
            <Plus size={17} />
            Add truck
          </button>
        </div>
      </section>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total trucks
            </p>

            <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-700">
              <TruckIcon size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : totalTrucks}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Matching current filters
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Available
            </p>

            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
              <CheckCircle2 size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : availableCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            On this page
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              In transit
            </p>

            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
              <TruckIcon size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : inTransitCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            On this page
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Maintenance
            </p>

            <div className="rounded-xl bg-amber-50 p-2.5 text-amber-700">
              <AlertCircle size={19} />
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
            {isLoading ? "—" : maintenanceCount}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            On this page
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-slate-900">
            Fleet directory
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Search by truck number, current hub or route hub.
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Search form */}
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
                placeholder="Truck number, hub ID or route..."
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
            <option value="AVAILABLE">Available</option>
            <option value="IN_TRANSIT">In transit</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="DISABLED">Disabled</option>
          </select>

          {/* Reset filters */}
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <XCircle size={16} />
            Reset
          </button>
        </div>

        {/* Active filters */}
        {(appliedSearch || statusFilter !== "ALL") && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Active filters:</span>

            {appliedSearch && (
              <span className="rounded-full bg-cyan-50 px-3 py-1 font-medium text-cyan-700">
                Search: {appliedSearch}
              </span>
            )}

            {statusFilter !== "ALL" && (
              <span className="rounded-full bg-blue-50 px-3 py-1 font-medium text-blue-700">
                Status: {statusFilter.replaceAll("_", " ")}
              </span>
            )}
          </div>
        )}
      </section>

      {/* Truck table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-900">
              Registered trucks
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Showing up to {PAGE_SIZE} trucks per page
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

        {/* Loading */}
        {isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle
              size={32}
              className="animate-spin text-cyan-600"
            />

            <p className="text-sm text-slate-500">
              Loading fleet information...
            </p>
          </div>
        )}

        {/* Error */}
        {isError && !isLoading && (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <AlertCircle
              size={36}
              className="text-red-500"
            />

            <h3 className="mt-3 font-semibold text-slate-900">
              Failed to load trucks
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-500">
              {getErrorMessage(error)}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !isError && trucks.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
              <TruckIcon size={30} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-900">
              No trucks found
            </h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              No trucks match the current filters. Try another search
              or register a new truck.
            </p>

            <button
              type="button"
              onClick={handleCreateTruck}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-800"
            >
              <Plus size={16} />
              Add first truck
            </button>
          </div>
        )}

        {/* Truck list */}
        {!isLoading && !isError && trucks.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4">Truck</th>
                    <th className="px-5 py-4">Location & route</th>
                    <th className="px-5 py-4">Temperature</th>
                    <th className="px-5 py-4">Capacity</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Active</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {trucks.map((truck) => {
                    const utilization =
                      truck.totalCapacity > 0
                        ? Math.min(
                            100,
                            Math.max(
                              0,
                              (truck.reservedCapacity /
                                truck.totalCapacity) *
                                100
                            )
                          )
                        : 0;

                    const temperatureInRange =
                      truck.currentTemperature >=
                        truck.temperatureRange.minCelsius &&
                      truck.currentTemperature <=
                        truck.temperatureRange.maxCelsius;

                    return (
                      <tr
                        key={truck._id}
                        className="transition hover:bg-slate-50/80"
                      >
                        {/* Truck number */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                              <TruckIcon size={19} />
                            </div>

                            <div>
                              <p className="font-semibold text-slate-900">
                                {truck.truckNumber}
                              </p>

                              <p className="mt-0.5 text-xs text-slate-400">
                                ID: {truck._id.slice(-8)}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Location and route */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-sm font-medium text-slate-800">
                            <MapPin
                              size={14}
                              className="text-cyan-600"
                            />

                            {truck.currentLocation?.hubId || "N/A"}
                          </div>

                          <p className="mt-1 max-w-48 truncate text-xs text-slate-400">
                            {truck.routeHubIds?.join(" → ") ||
                              "No route"}
                          </p>
                        </td>

                        {/* Temperature */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            <Thermometer
                              size={15}
                              className={
                                temperatureInRange
                                  ? "text-emerald-600"
                                  : "text-red-600"
                              }
                            />

                            <span className="text-sm font-semibold text-slate-800">
                              {truck.currentTemperature}°C
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-slate-400">
                            {truck.temperatureRange.minCelsius}°C to{" "}
                            {truck.temperatureRange.maxCelsius}°C
                          </p>
                        </td>

                        {/* Capacity */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                            <Package
                              size={15}
                              className="text-slate-400"
                            />

                            {truck.availableCapacity} /{" "}
                            {truck.totalCapacity}
                          </div>

                          <div className="mt-2 h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-amber-400"
                              style={{
                                width: `${utilization}%`,
                              }}
                            />
                          </div>

                          <p className="mt-1 text-[11px] text-slate-400">
                            {truck.reservedCapacity} reserved
                          </p>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                              statusStyles[truck.status]
                            }`}
                          >
                            {truck.status.replaceAll("_", " ")}
                          </span>
                        </td>

                        {/* Active status */}
                        <td className="px-5 py-4">
                          {truck.isActive ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 size={15} />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                              <XCircle size={15} />
                              Inactive
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              title="View details"
                              onClick={() =>
                                setDetailsTruckId(truck._id)
                              }
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-cyan-50 hover:text-cyan-700"
                            >
                              <Eye size={17} />
                            </button>

                            <button
                              type="button"
                              title="Edit truck"
                              onClick={() =>
                                handleEditTruck(truck)
                              }
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
                            >
                              <Pencil size={17} />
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
                  {totalTrucks}
                </span>{" "}
                trucks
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
                  onClick={() => handlePageChange(totalPages)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronsRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Create / Edit modal */}
      {isFormOpen && (
        <TruckFormModal
          key={selectedTruck?._id ?? "create"}
          truck={selectedTruck}
          onClose={handleFormClose}
        />
      )}

      {/* Details drawer */}
      {detailsTruckId && (
        <TruckDetailsDrawer
          truckId={detailsTruckId}
          onClose={() => setDetailsTruckId(null)}
          onEdit={handleEditTruck}
          onDeleted={() => {
            refetch();

            if (
              trucks.length === 1 &&
              currentPage > 1
            ) {
              setCurrentPage((previous) => previous - 1);
            }
          }}
        />
      )}
    </div>
  );
};

export default TruckPage;
