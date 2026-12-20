
import { useMemo, useState } from "react";

import {
  AlertCircle,
  ArrowDownUp,
  CalendarDays,
  ChevronRight,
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

import ShipmentFormModal from "../components/shipments/ShipmentFormModal";


import {
  formatDate,
  getApiErrorMessage,
  priorityStyles,
  shipmentStatusStyles,
} from "../utils/shipment.utils";

import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from "../redux/types/shipment.types";
import ShipmentDetailsDrawer from "../components/shipments/ShipmentDetailsDrawer";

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

function StatusBadge({ status }: { status: ShipmentStatus }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1.5 text-[10px] font-bold ring-1 ring-inset ${shipmentStatusStyles[status]}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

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

          <ArrowDownUp size={13} className="shrink-0 text-slate-300" />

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
              className="h-full rounded-full bg-cyan-500"
              style={{ width: `${allocationPercentage}%` }}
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
          <CalendarDays size={13} className="text-slate-400" />

          {formatDate(shipment.createdAt)}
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

export default function ShipmentPage() {
  const {
    data: shipments = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetShipmentsQuery();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [priorityFilter, setPriorityFilter] =
    useState<PriorityFilter>("ALL");

  const [createModalOpen, setCreateModalOpen] = useState(false);

  const [selectedShipmentId, setSelectedShipmentId] =
    useState<string | null>(null);

  // Calculate metrics from real API data.
  const metrics = useMemo(() => {
    return {
      total: shipments.length,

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
  }, [shipments]);

  // Client-side filtering of the loaded API data.
  const filteredShipments = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return shipments.filter((shipment) => {
      const matchesSearch =
        !normalizedSearch ||
        shipment.shipmentNumber.toLowerCase().includes(normalizedSearch) ||
        shipment.customerName.toLowerCase().includes(normalizedSearch) ||
        shipment.cargoType.toLowerCase().includes(normalizedSearch) ||
        shipment.originHubId.toLowerCase().includes(normalizedSearch) ||
        shipment.destinationHubId.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "ALL" ||
        shipment.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" ||
        shipment.priority === priorityFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority
      );
    });
  }, [shipments, search, statusFilter, priorityFilter]);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-7">
      {/* Page heading */}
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
            onClick={() => void refetch()}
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

      {/* Metric cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total shipments"
          value={metrics.total}
          icon={Package}
          color="bg-blue-50 text-blue-700"
          description="Shipments returned by backend"
        />

        <MetricCard
          title="Pending bookings"
          value={metrics.pending}
          icon={CalendarDays}
          color="bg-amber-50 text-amber-700"
          description="Awaiting truck allocation"
        />

        <MetricCard
          title="Active shipments"
          value={metrics.active}
          icon={Truck}
          color="bg-cyan-50 text-cyan-700"
          description="Booked and in-transit"
        />

        <MetricCard
          title="Disrupted shipments"
          value={metrics.disrupted}
          icon={AlertCircle}
          color="bg-red-50 text-red-700"
          description="Require emergency workflow"
        />
      </section>

      {/* Main shipment table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Table heading */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              All shipments
            </h2>

            <p className="mt-1 text-[11px] text-slate-400">
              Showing {filteredShipments.length} of {shipments.length} loaded records
            </p>
          </div>

          <div className="relative w-full sm:max-w-[290px]">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shipments, customers..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-xs outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white focus:ring-4 focus:ring-cyan-500/10"
            />
          </div>
        </div>

        {/* Status tabs */}
        <div className="custom-scrollbar flex items-center gap-1 overflow-x-auto border-b border-slate-100 px-4 py-3 sm:px-6">
          {statusFilters.map((status) => {
            const active = statusFilter === status;

            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-[10px] font-bold transition ${
                  active
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {status === "ALL"
                  ? "All shipments"
                  : status.replace("_", " ")}
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Filter size={15} />
            Advanced filters
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as PriorityFilter)
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[11px] font-semibold text-slate-600 outline-none focus:border-cyan-500"
            >
              <option value="ALL">All priorities</option>
              <option value="LOW">Low priority</option>
              <option value="NORMAL">Normal priority</option>
              <option value="HIGH">High priority</option>
              <option value="CRITICAL">Critical priority</option>
            </select>

            {(search || statusFilter !== "ALL" ||
              priorityFilter !== "ALL") && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2.5 text-[11px] font-semibold text-red-600 transition hover:bg-red-50"
              >
                <X size={13} />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Loading */}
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

        {/* API error */}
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
              onClick={() => void refetch()}
              className="mt-5 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white hover:bg-slate-700"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty and filtered states */}
        {!isLoading && !isError && filteredShipments.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
            <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
              <Package size={27} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-slate-900">
              {shipments.length === 0
                ? "No shipments found"
                : "No matching shipments"}
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
              {shipments.length === 0
                ? "Create your first shipment to start managing cold-chain cargo."
                : "Try another search term or change your filters."}
            </p>

            {shipments.length === 0 ? (
              <button
                type="button"
                onClick={() => setCreateModalOpen(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-cyan-700 px-5 py-3 text-xs font-bold text-white"
              >
                <CirclePlus size={15} />
                Create shipment
              </button>
            ) : (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-xl border border-slate-200 px-5 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* Desktop table */}
        {!isLoading && !isError && filteredShipments.length > 0 && (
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
                  {filteredShipments.map((shipment) => (
                    <ShipmentTableRow
                      key={shipment._id}
                      shipment={shipment}
                      onSelect={setSelectedShipmentId}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-[10px] text-slate-400">
                Showing {filteredShipments.length} shipment records
              </p>

              {isFetching && (
                <span className="inline-flex items-center gap-2 text-[10px] font-semibold text-cyan-700">
                  <LoaderCircle size={13} className="animate-spin" />
                  Updating data...
                </span>
              )}
            </div>
          </>
        )}
      </section>

      {/* Modals */}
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
