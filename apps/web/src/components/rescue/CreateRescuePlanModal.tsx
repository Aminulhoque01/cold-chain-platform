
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
