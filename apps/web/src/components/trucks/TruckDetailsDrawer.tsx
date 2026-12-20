
import { useState } from "react";
import {
  X,
  Truck as TruckIcon,
  MapPin,
  Thermometer,
  Package,
  Route,
  CalendarDays,
  Pencil,
  Trash2,
  AlertCircle,
  LoaderCircle,
  CheckCircle2,
  Activity,
} from "lucide-react";

import { useGetTruckByIdQuery, useDeleteTruckMutation } from "../../redux/api/truckApi";
import type { Truck } from "../../redux/types/truck.types";
import { getApiErrorMessage } from "../../utils/shipment.utils";

interface TruckDetailsDrawerProps {
  truckId: string;
  onClose: () => void;
  onEdit: (truck: Truck) => void;
  onDeleted: () => void;
}

const statusStyles: Record<string, string> = {
  AVAILABLE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  IN_TRANSIT: "bg-blue-50 text-blue-700 ring-blue-200",
  MAINTENANCE: "bg-amber-50 text-amber-700 ring-amber-200",
  DISABLED: "bg-red-50 text-red-700 ring-red-200",
};

const formatDate = (date?: string) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString();
};

const TruckDetailsDrawer = ({
  truckId,
  onClose,
  onEdit,
  onDeleted,
}: TruckDetailsDrawerProps) => {
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const {
    data: truck,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetTruckByIdQuery(truckId);

  const [deleteTruck, { isLoading: isDeleting }] =
    useDeleteTruckMutation();

  const handleDelete = async () => {
    setDeleteError("");

    try {
      await deleteTruck(truckId).unwrap();
      onDeleted();
      onClose();
    } catch (err) {
      setDeleteError(getApiErrorMessage(err));
    }
  };

  const handleEdit = () => {
    if (!truck) return;

    onEdit(truck);
  };

  const capacityPercentage =
    truck && truck.totalCapacity > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (truck.reservedCapacity / truck.totalCapacity) * 100
          )
        )
      : 0;

  const availablePercentage =
    truck && truck.totalCapacity > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (truck.availableCapacity / truck.totalCapacity) * 100
          )
        )
      : 0;

  const reservedPercentage =
    truck && truck.totalCapacity > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (truck.reservedCapacity / truck.totalCapacity) * 100
          )
        )
      : 0;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close truck details"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
      />

      {/* Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-600">
              Fleet management
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Truck details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={21} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {isLoading && (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3">
              <LoaderCircle className="animate-spin text-cyan-600" size={32} />
              <p className="text-sm text-slate-500">
                Loading truck information...
              </p>
            </div>
          )}

          {isError && !isLoading && (
            <div className="flex min-h-72 flex-col items-center justify-center text-center">
              <AlertCircle size={36} className="text-red-500" />

              <h3 className="mt-4 font-semibold text-slate-900">
                Unable to load truck
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {getApiErrorMessage(error)}
              </p>

              <button
                type="button"
                onClick={() => refetch()}
                className="mt-5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
              >
                Try again
              </button>
            </div>
          )}

          {truck && !isLoading && (
            <div className="space-y-6">
              {/* Truck identity */}
              <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-700">
                    <TruckIcon size={28} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-xl font-bold text-slate-900">
                      {truck.truckNumber}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Current hub: {truck.currentLocation?.hubId || "Not assigned"}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                          statusStyles[truck.status] ??
                          "bg-slate-100 text-slate-600 ring-slate-200"
                        }`}
                      >
                        {truck.status.replaceAll("_", " ")}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          truck.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {truck.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* Capacity */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Package size={18} className="text-cyan-600" />
                  <h3 className="font-semibold text-slate-900">
                    Capacity overview
                  </h3>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-xs text-slate-500">Total</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                      {truck.totalCapacity}
                    </p>
                    <p className="text-xs text-slate-400">Pallets</p>
                  </div>

                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3">
                    <p className="text-xs text-emerald-700">Available</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-emerald-700">
                      {truck.availableCapacity}
                    </p>
                    <p className="text-xs text-emerald-600">Pallets</p>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                    <p className="text-xs text-amber-700">Reserved</p>
                    <p className="mt-1 text-xl font-bold tabular-nums text-amber-700">
                      {truck.reservedCapacity}
                    </p>
                    <p className="text-xs text-amber-600">Pallets</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-2 flex justify-between text-xs text-slate-500">
                    <span>Capacity utilization</span>
                    <span className="font-semibold text-slate-700">
                      {capacityPercentage.toFixed(1)}%
                    </span>
                  </div>

                  <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="bg-amber-400 transition-all"
                      style={{ width: `${reservedPercentage}%` }}
                    />
                    <div
                      className="bg-emerald-500 transition-all"
                      style={{ width: `${availablePercentage}%` }}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
                      Available
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
                      Reserved
                    </span>
                  </div>
                </div>
              </section>

              {/* Temperature */}
              <section className="rounded-2xl border border-slate-200 p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Thermometer size={18} className="text-cyan-600" />
                  <h3 className="font-semibold text-slate-900">
                    Temperature monitoring
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      Current temperature
                    </p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {truck.currentTemperature}°C
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Allowed temperature
                    </p>
                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {truck.temperatureRange.minCelsius}°C to{" "}
                      {truck.temperatureRange.maxCelsius}°C
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                  {truck.currentTemperature >=
                    truck.temperatureRange.minCelsius &&
                  truck.currentTemperature <=
                    truck.temperatureRange.maxCelsius ? (
                    <>
                      <CheckCircle2 size={16} className="text-emerald-600" />
                      <span className="text-emerald-700">
                        Current temperature is within range
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertCircle size={16} className="text-red-600" />
                      <span className="text-red-700">
                        Current temperature is outside allowed range
                      </span>
                    </>
                  )}
                </div>
              </section>

              {/* Route */}
              <section className="rounded-2xl border border-slate-200 p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Route size={18} className="text-cyan-600" />
                  <h3 className="font-semibold text-slate-900">
                    Route information
                  </h3>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin size={17} className="mt-0.5 shrink-0 text-cyan-600" />

                  <div>
                    <p className="text-xs text-slate-500">Current location</p>
                    <p className="font-medium text-slate-800">
                      {truck.currentLocation?.hubId || "Not assigned"}
                    </p>

                    {truck.currentLocation?.latitude !== undefined &&
                      truck.currentLocation?.longitude !== undefined && (
                        <p className="mt-1 text-xs text-slate-500">
                          {truck.currentLocation.latitude},{" "}
                          {truck.currentLocation.longitude}
                        </p>
                      )}
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <p className="mb-2 text-xs font-medium text-slate-500">
                    Allowed route hubs
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {truck.routeHubIds?.length ? (
                      truck.routeHubIds.map((hubId, index) => (
                        <span
                          key={`${hubId}-${index}`}
                          className="rounded-lg bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-700"
                        >
                          {hubId}
                        </span>
                      ))
                    ) : (
                      <span className="text-sm text-slate-400">
                        No route hubs configured
                      </span>
                    )}
                  </div>
                </div>
              </section>

              {/* Additional information */}
              <section className="rounded-2xl border border-slate-200 p-4">
                <div className="mb-4 flex items-center gap-2">
                  <Activity size={18} className="text-cyan-600" />
                  <h3 className="font-semibold text-slate-900">
                    Additional information
                  </h3>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CalendarDays size={16} className="mt-0.5 text-slate-400" />
                    <div>
                      <p className="text-xs text-slate-500">Created at</p>
                      <p className="text-sm font-medium text-slate-700">
                        {formatDate(truck.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CalendarDays size={16} className="mt-0.5 text-slate-400" />
                    <div>
                      <p className="text-xs text-slate-500">Last updated</p>
                      <p className="text-sm font-medium text-slate-700">
                        {formatDate(truck.updatedAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Delete confirmation */}
              {showDeleteConfirmation && (
                <section className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      size={20}
                      className="mt-0.5 shrink-0 text-red-600"
                    />

                    <div className="flex-1">
                      <h4 className="font-semibold text-red-800">
                        Deactivate this truck?
                      </h4>

                      <p className="mt-1 text-sm text-red-700">
                        The truck will be soft-deleted and will no longer be
                        available for new allocations. Trucks with active
                        reservations cannot be deactivated.
                      </p>

                      {deleteError && (
                        <p className="mt-3 text-sm font-medium text-red-800">
                          {deleteError}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={handleDelete}
                          className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isDeleting && (
                            <LoaderCircle size={15} className="animate-spin" />
                          )}
                          {isDeleting ? "Deactivating..." : "Confirm deactivation"}
                        </button>

                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => {
                            setShowDeleteConfirmation(false);
                            setDeleteError("");
                          }}
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}
        </div>

        {/* Footer actions */}
        {truck && !isLoading && !isError && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:px-7">
            <button
              type="button"
              onClick={() => setShowDeleteConfirmation(true)}
              disabled={isDeleting || showDeleteConfirmation}
              className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={16} />
              Deactivate
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={handleEdit}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                <Pencil size={15} />
                Edit truck
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default TruckDetailsDrawer;
