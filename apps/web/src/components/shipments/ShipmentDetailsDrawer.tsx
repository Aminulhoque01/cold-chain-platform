
import { useState, type FormEvent } from "react";

import {
  AlertCircle,
  ArrowDown,

  CalendarDays,
  CheckCircle2,
  LoaderCircle,
  MapPin,
  Package,
  Route,
  Snowflake,
  Thermometer,
  Truck,
  X,
} from "lucide-react";

 

 
import type { ShipmentStatus } from "../../redux/types/shipment.types";
import { formatDate, formatTemperature, getApiErrorMessage, priorityStyles, shipmentStatusStyles } from "../../utils/shipment.utils";
import { useAllocateShipmentMutation, useCancelShipmentMutation, useDeliverShipmentMutation, useGetCompatibleTrucksQuery, useGetShipmentByIdQuery } from "../../redux/api/shipmentApi";

 

interface ShipmentDetailsDrawerProps {
  shipmentId: string;
  onClose: () => void;
}

type ActionType = "ALLOCATE" | "CANCEL" | "DELIVER" | null;

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
      {children}
    </h3>
  );
}

function StatusBadge({ status }: { status: ShipmentStatus }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold ring-1 ring-inset ${shipmentStatusStyles[status]}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

export default function ShipmentDetailsDrawer({
  shipmentId,
  onClose,
}: ShipmentDetailsDrawerProps) {
  const {
    data: shipment,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetShipmentByIdQuery(shipmentId);

  const {
    data: compatibleTrucks = [],
    isLoading: trucksLoading,
    isError: trucksError,
  } = useGetCompatibleTrucksQuery(shipmentId, {
    skip: shipment?.status !== "PENDING",
  });

  const [allocateShipment, allocationState] =
    useAllocateShipmentMutation();

  const [cancelShipment, cancellationState] =
    useCancelShipmentMutation();

  const [deliverShipment, deliveryState] =
    useDeliverShipmentMutation();

  const [action, setAction] = useState<ActionType>(null);

  const [cancelledBy, setCancelledBy] = useState(
    "OPERATIONS_DISPATCHER"
  );

  const [cancelReason, setCancelReason] = useState("");

  const [deliveredBy, setDeliveredBy] = useState(
    "OPERATIONS_DISPATCHER"
  );

  const [deliveryReference, setDeliveryReference] = useState("");

  const [deliveryNotes, setDeliveryNotes] = useState("");

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const busy =
    allocationState.isLoading ||
    cancellationState.isLoading ||
    deliveryState.isLoading;

  const handleAllocation = async () => {
    setFeedback(null);

    try {
      await allocateShipment({
        shipmentId,
        idempotencyKey: globalThis.crypto.randomUUID(),
      }).unwrap();

      setAction(null);

      setFeedback({
        type: "success",
        message:
          "Shipment allocated successfully. Truck capacities have been reserved.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: getApiErrorMessage(error),
      });
    }
  };

  const handleCancel = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    try {
      const result = await cancelShipment({
        shipmentId,
        cancelledBy: cancelledBy.trim(),
        reason: cancelReason.trim(),
      }).unwrap();

      setAction(null);

      setFeedback({
        type: "success",
        message: result.message,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: getApiErrorMessage(error),
      });
    }
  };

  const handleDeliver = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);

    try {
      const result = await deliverShipment({
        shipmentId,
        deliveredBy: deliveredBy.trim(),
        deliveryReference: deliveryReference.trim(),
        notes: deliveryNotes.trim() || undefined,
      }).unwrap();

      setAction(null);

      setFeedback({
        type: "success",
        message: result.message,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: getApiErrorMessage(error),
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      <button
        type="button"
        aria-label="Close shipment details"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/50 backdrop-blur-[2px]"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shipment details"
        className="relative flex h-full w-full max-w-[650px] flex-col bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-700">
              Shipment workspace
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900">
              Shipment details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        {/* Content */}
        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-6 sm:px-7">
          {isLoading && (
            <div className="flex min-h-60 items-center justify-center gap-3 text-sm text-slate-500">
              <LoaderCircle size={20} className="animate-spin" />
              Loading shipment details...
            </div>
          )}

          {isError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
              <p className="text-sm font-semibold text-red-800">
                Unable to load shipment
              </p>

              <p className="mt-2 text-xs text-red-600">
                {getApiErrorMessage(error)}
              </p>

              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white"
              >
                Retry
              </button>
            </div>
          )}

          {shipment && (
            <div className="space-y-6">
              {/* Feedback */}
              {feedback && (
                <div
                  role="status"
                  className={`flex items-start gap-2 rounded-xl border p-3 text-xs leading-5 ${
                    feedback.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {feedback.type === "success" ? (
                    <CheckCircle2 size={17} className="shrink-0" />
                  ) : (
                    <AlertCircle size={17} className="shrink-0" />
                  )}

                  {feedback.message}
                </div>
              )}

              {/* Shipment identity */}
              <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Package size={15} />
                      Shipment reference
                    </div>

                    <h3 className="mt-2 break-all text-xl font-bold text-slate-900">
                      {shipment.shipmentNumber}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {shipment.customerName}
                    </p>
                  </div>

                  <StatusBadge status={shipment.status} />
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-lg px-3 py-1.5 text-[10px] font-bold ${priorityStyles[shipment.priority]}`}
                  >
                    {shipment.priority} PRIORITY
                  </span>

                  <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600">
                    {shipment.cargoType}
                  </span>
                </div>
              </section>

              {/* Shipment metrics */}
              <section>
                <SectionTitle>Shipment overview</SectionTitle>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-medium text-slate-400">
                      Total pallets
                    </p>

                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {shipment.palletCount}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-medium text-slate-400">
                      Allocated
                    </p>

                    <p className="mt-2 text-2xl font-bold text-cyan-700">
                      {shipment.allocatedPallets}
                    </p>
                  </div>

                  <div className="col-span-2 rounded-xl border border-slate-200 p-4 sm:col-span-1">
                    <p className="text-[10px] font-medium text-slate-400">
                      Remaining
                    </p>

                    <p className="mt-2 text-2xl font-bold text-slate-900">
                      {Math.max(
                        0,
                        shipment.palletCount -
                          shipment.allocatedPallets
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-600">
                      Allocation progress
                    </span>

                    <span className="text-slate-500">
                      {Math.round(
                        (shipment.allocatedPallets /
                          Math.max(1, shipment.palletCount)) *
                          100
                      )}
                      %
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-600 to-sky-400 transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          (shipment.allocatedPallets /
                            Math.max(1, shipment.palletCount)) *
                            100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </section>

              {/* Route */}
              <section>
                <SectionTitle>Transport route</SectionTitle>

                <div className="rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
                      <MapPin size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Origin
                      </p>

                      <p className="mt-1 break-all text-sm font-bold text-slate-900">
                        {shipment.originHubId}
                      </p>
                    </div>

                    <ArrowDown size={19} className="text-slate-300" />

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Destination
                      </p>

                      <p className="mt-1 break-all text-sm font-bold text-slate-900">
                        {shipment.destinationHubId}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4">
                    <Thermometer
                      size={16}
                      className="text-cyan-700"
                    />

                    <div>
                      <p className="text-[10px] text-slate-400">
                        Required temperature range
                      </p>

                      <p className="mt-0.5 text-xs font-bold text-slate-800">
                        {formatTemperature(
                          shipment.requiredTemperatureRange.minCelsius,
                          shipment.requiredTemperatureRange.maxCelsius
                        )}
                      </p>
                    </div>

                    <Snowflake
                      size={17}
                      className="ml-auto text-cyan-600"
                    />
                  </div>
                </div>
              </section>

              {/* Allocations */}
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <SectionTitle>Truck allocations</SectionTitle>

                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">
                    {shipment.allocations.length} trucks
                  </span>
                </div>

                {shipment.allocations.length > 0 ? (
                  <div className="overflow-hidden rounded-2xl border border-slate-200">
                    {shipment.allocations.map((allocation) => (
                      <div
                        key={allocation.truckId}
                        className="flex items-center justify-between gap-3 border-b border-slate-100 p-4 last:border-b-0"
                      >
                        <div className="flex items-center gap-3">
                          <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                            <Truck size={19} />
                          </div>

                          <div>
                            <p className="text-xs font-bold text-slate-900">
                              {allocation.truckNumber}
                            </p>

                            <p className="mt-1 text-[10px] text-slate-400">
                              Truck allocation
                            </p>
                          </div>
                        </div>

                        <span className="rounded-lg bg-cyan-50 px-3 py-2 text-xs font-bold text-cyan-800">
                          {allocation.palletCount} pallets
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-7 text-center">
                    <Truck
                      size={24}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 text-xs font-semibold text-slate-600">
                      No truck allocations yet
                    </p>

                    <p className="mt-1 text-[11px] text-slate-400">
                      Compatible trucks can be checked below.
                    </p>
                  </div>
                )}
              </section>

              {/* Compatible trucks */}
              {shipment.status === "PENDING" && (
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <SectionTitle>Compatible trucks</SectionTitle>

                    <span className="rounded-lg bg-cyan-50 px-2.5 py-1 text-[10px] font-semibold text-cyan-800">
                      Temperature matched
                    </span>
                  </div>

                  {trucksLoading ? (
                    <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-6 text-xs text-slate-500">
                      <LoaderCircle
                        size={17}
                        className="animate-spin"
                      />
                      Checking compatible trucks...
                    </div>
                  ) : trucksError ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                      Unable to retrieve compatible trucks.
                    </div>
                  ) : compatibleTrucks.length > 0 ? (
                    <div className="space-y-2">
                      {compatibleTrucks.map((truck) => (
                        <div
                          key={truck._id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="rounded-lg bg-slate-100 p-2 text-slate-700">
                              <Truck size={18} />
                            </div>

                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900">
                                {truck.truckNumber}
                              </p>

                              <p className="mt-1 text-[10px] text-slate-400">
                                Current temperature:{" "}
                                {truck.currentTemperature}°C
                              </p>
                            </div>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-xs font-bold text-emerald-700">
                              {truck.availableCapacity} pallets
                            </p>

                            <p className="mt-1 text-[10px] text-slate-400">
                              Available capacity
                            </p>
                          </div>
                        </div>
                      ))}

                      <p className="rounded-xl bg-cyan-50 p-3 text-[11px] leading-5 text-cyan-900">
                        The backend will automatically distribute
                        the shipment across compatible trucks and
                        reserve all required capacity atomically.
                      </p>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
                      No compatible trucks are currently available
                      for this shipment's temperature requirements.
                    </div>
                  )}

                  {compatibleTrucks.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setAction("ALLOCATE")}
                      disabled={busy}
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0e7490] px-4 py-3.5 text-xs font-bold text-white shadow-lg shadow-cyan-900/10 transition hover:bg-[#155e75] disabled:opacity-50"
                    >
                      <Truck size={16} />
                      Allocate shipment automatically
                    </button>
                  )}
                </section>
              )}

              {/* Action confirmation */}
              {action === "ALLOCATE" && (
                <section className="rounded-2xl border border-cyan-200 bg-cyan-50/70 p-4">
                  <h3 className="text-sm font-bold text-cyan-950">
                    Confirm automatic allocation
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-cyan-900">
                    The backend will reserve all required pallets
                    across compatible trucks in one transaction.
                    If capacity is insufficient, the allocation
                    transaction will roll back.
                  </p>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setAction(null)}
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-600"
                    >
                      Go back
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleAllocation}
                      className="flex-1 rounded-xl bg-cyan-700 px-3 py-3 text-xs font-bold text-white disabled:opacity-50"
                    >
                      {allocationState.isLoading
                        ? "Allocating..."
                        : "Confirm allocation"}
                    </button>
                  </div>
                </section>
              )}

              {action === "CANCEL" && (
                <section className="rounded-2xl border border-red-200 bg-red-50/60 p-4">
                  <h3 className="text-sm font-bold text-red-900">
                    Cancel shipment
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-red-800">
                    This operation will release this shipment's
                    reserved truck capacity.
                  </p>

                  <form onSubmit={handleCancel} className="mt-4 space-y-3">
                    <label className="block text-xs font-semibold text-slate-700">
                      Cancelled by
                      <input
                        required
                        minLength={2}
                        maxLength={100}
                        value={cancelledBy}
                        onChange={(e) =>
                          setCancelledBy(e.target.value)
                        }
                        className={fieldClass}
                      />
                    </label>

                    <label className="block text-xs font-semibold text-slate-700">
                      Cancellation reason
                      <textarea
                        required
                        minLength={5}
                        maxLength={500}
                        rows={3}
                        value={cancelReason}
                        onChange={(e) =>
                          setCancelReason(e.target.value)
                        }
                        placeholder="Enter the reason for cancellation"
                        className={fieldClass}
                      />
                    </label>

                    {cancellationState.error && (
                      <p className="text-xs text-red-700">
                        {getApiErrorMessage(cancellationState.error)}
                      </p>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setAction(null)}
                        disabled={busy}
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-600"
                      >
                        Go back
                      </button>

                      <button
                        type="submit"
                        disabled={
                          busy ||
                          cancelledBy.trim().length < 2 ||
                          cancelReason.trim().length < 5
                        }
                        className="flex-1 rounded-xl bg-red-600 px-3 py-3 text-xs font-bold text-white disabled:opacity-50"
                      >
                        {cancellationState.isLoading
                          ? "Cancelling..."
                          : "Confirm cancellation"}
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {action === "DELIVER" && (
                <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                  <h3 className="text-sm font-bold text-emerald-900">
                    Confirm shipment delivery
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-emerald-800">
                    Delivery will release this shipment's truck
                    reservations and record the delivery audit.
                  </p>

                  <form onSubmit={handleDeliver} className="mt-4 space-y-3">
                    <label className="block text-xs font-semibold text-slate-700">
                      Delivered by
                      <input
                        required
                        minLength={2}
                        maxLength={100}
                        value={deliveredBy}
                        onChange={(e) =>
                          setDeliveredBy(e.target.value)
                        }
                        className={fieldClass}
                      />
                    </label>

                    <label className="block text-xs font-semibold text-slate-700">
                      Delivery reference
                      <input
                        required
                        minLength={3}
                        maxLength={150}
                        value={deliveryReference}
                        onChange={(e) =>
                          setDeliveryReference(e.target.value)
                        }
                        placeholder="DELIVERY-REF-001"
                        className={fieldClass}
                      />
                    </label>

                    <label className="block text-xs font-semibold text-slate-700">
                      Notes (optional)
                      <textarea
                        rows={2}
                        maxLength={1000}
                        value={deliveryNotes}
                        onChange={(e) =>
                          setDeliveryNotes(e.target.value)
                        }
                        placeholder="Delivery notes"
                        className={fieldClass}
                      />
                    </label>

                    {deliveryState.error && (
                      <p className="text-xs text-red-700">
                        {getApiErrorMessage(deliveryState.error)}
                      </p>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setAction(null)}
                        disabled={busy}
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs font-semibold text-slate-600"
                      >
                        Go back
                      </button>

                      <button
                        type="submit"
                        disabled={
                          busy ||
                          deliveredBy.trim().length < 2 ||
                          deliveryReference.trim().length < 3
                        }
                        className="flex-1 rounded-xl bg-emerald-700 px-3 py-3 text-xs font-bold text-white disabled:opacity-50"
                      >
                        {deliveryState.isLoading
                          ? "Processing..."
                          : "Confirm delivery"}
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {/* Available lifecycle actions */}
              {action === null && (
                <section>
                  <SectionTitle>Available actions</SectionTitle>

                  <div className="flex flex-wrap gap-2">
                    {(shipment.status === "PENDING" ||
                      shipment.status === "BOOKED") && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setAction("CANCEL")}
                        className="rounded-xl border border-red-200 bg-white px-4 py-3 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        Cancel shipment
                      </button>
                    )}

                    {shipment.status === "IN_TRANSIT" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setAction("DELIVER")}
                        className="rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                      >
                        Confirm delivery
                      </button>
                    )}

                    {(shipment.status === "DISRUPTED" ||
                      shipment.status === "DELIVERED" ||
                      shipment.status === "CANCELLED") && (
                      <p className="rounded-xl bg-slate-100 px-4 py-3 text-xs text-slate-600">
                        No direct lifecycle action is available
                        for this status.
                      </p>
                    )}
                  </div>
                </section>
              )}

              {/* Created date */}
              <div className="flex items-center gap-2 border-t border-slate-100 pt-5 text-xs text-slate-400">
                <CalendarDays size={15} />

                Created on {formatDate(shipment.createdAt)}
              </div>
            </div>
          )}
        </div>

        {/* Drawer footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-5 py-4 sm:px-7">
          <div className="flex items-center gap-2 text-[10px] text-slate-500">
            <Route size={14} />
            Shipment operations
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </aside>
    </div>
  );
}
