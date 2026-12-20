
import { useState } from "react";

import {
  AlertCircle,
  LoaderCircle,
  PackagePlus,
  X,
} from "lucide-react";

import { useCreateShipmentMutation } from "../../redux/api/shipmentApi";
import { getApiErrorMessage } from "../../utils/shipment.utils";

import type {
  CreateShipmentRequest,
  ShipmentPriority,
} from "../../redux/types/shipment.types";

interface ShipmentFormModalProps {
  onClose: () => void;
}

const initialForm = {
  shipmentNumber: "",
  customerName: "",
  cargoType: "Frozen Food",
  palletCount: "5",
  minCelsius: "-25",
  maxCelsius: "-15",
  originHubId: "",
  destinationHubId: "",
  priority: "NORMAL" as ShipmentPriority,
};

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

const labelClass =
  "text-xs font-semibold text-slate-700";

export default function ShipmentFormModal({
  onClose,
}: ShipmentFormModalProps) {
  const [form, setForm] = useState(initialForm);
  const [validationError, setValidationError] = useState("");

  const [
    createShipment,
    { isLoading, error },
  ] = useCreateShipmentMutation();

  const updateField = (name: string, value: string) => {
    setValidationError("");

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const minCelsius = Number(form.minCelsius);
    const maxCelsius = Number(form.maxCelsius);
    const palletCount = Number(form.palletCount);

    if (
      !Number.isFinite(minCelsius) ||
      !Number.isFinite(maxCelsius) ||
      minCelsius > maxCelsius
    ) {
      setValidationError(
        "Minimum temperature cannot exceed maximum temperature."
      );
      return;
    }

    if (!Number.isSafeInteger(palletCount) || palletCount < 1) {
      setValidationError(
        "Pallet count must be a positive whole number."
      );
      return;
    }

    const payload: CreateShipmentRequest = {
      shipmentNumber: form.shipmentNumber.trim(),
      customerName: form.customerName.trim(),
      cargoType: form.cargoType.trim(),
      palletCount,
      requiredTemperatureRange: {
        minCelsius,
        maxCelsius,
      },
      originHubId: form.originHubId.trim(),
      destinationHubId: form.destinationHubId.trim(),
      priority: form.priority,
    };

    try {
      await createShipment(payload).unwrap();
      onClose();
    } catch {
      // RTK Query error is displayed below.
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-3 sm:p-6">
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-shipment-title"
        className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-2xl"
      >
        {/* Modal header */}
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5 sm:px-7">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <PackagePlus size={22} />
            </div>

            <div>
              <h2
                id="create-shipment-title"
                className="text-lg font-bold text-slate-900"
              >
                Create new shipment
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Enter cargo and temperature requirements.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Close"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-6 sm:px-7">
            {(validationError || error) && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
              >
                <AlertCircle size={17} className="mt-0.5 shrink-0" />

                <span>
                  {validationError || getApiErrorMessage(error)}
                </span>
              </div>
            )}

            {/* Basic information */}
            <div>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Shipment information
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Shipment number
                  <input
                    required
                    minLength={1}
                    value={form.shipmentNumber}
                    onChange={(e) =>
                      updateField("shipmentNumber", e.target.value)
                    }
                    placeholder="SHP-2026-001"
                    className={fieldClass}
                  />
                </label>

                <label className={labelClass}>
                  Customer name
                  <input
                    required
                    value={form.customerName}
                    onChange={(e) =>
                      updateField("customerName", e.target.value)
                    }
                    placeholder="Customer company"
                    className={fieldClass}
                  />
                </label>

                <label className={labelClass}>
                  Cargo type
                  <input
                    required
                    value={form.cargoType}
                    onChange={(e) =>
                      updateField("cargoType", e.target.value)
                    }
                    placeholder="Frozen Food"
                    className={fieldClass}
                  />
                </label>

                <label className={labelClass}>
                  Pallet count
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={form.palletCount}
                    onChange={(e) =>
                      updateField("palletCount", e.target.value)
                    }
                    className={fieldClass}
                  />
                </label>
              </div>
            </div>

            {/* Temperature */}
            <div>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Temperature requirements
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Minimum temperature (°C)
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={form.minCelsius}
                    onChange={(e) =>
                      updateField("minCelsius", e.target.value)
                    }
                    className={fieldClass}
                  />
                </label>

                <label className={labelClass}>
                  Maximum temperature (°C)
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={form.maxCelsius}
                    onChange={(e) =>
                      updateField("maxCelsius", e.target.value)
                    }
                    className={fieldClass}
                  />
                </label>
              </div>
            </div>

            {/* Route */}
            <div>
              <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                Shipment route
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Origin hub
                  <input
                    required
                    value={form.originHubId}
                    onChange={(e) =>
                      updateField("originHubId", e.target.value)
                    }
                    placeholder="DHAKA"
                    className={fieldClass}
                  />
                </label>

                <label className={labelClass}>
                  Destination hub
                  <input
                    required
                    value={form.destinationHubId}
                    onChange={(e) =>
                      updateField("destinationHubId", e.target.value)
                    }
                    placeholder="CHITTAGONG"
                    className={fieldClass}
                  />
                </label>
              </div>
            </div>

            {/* Priority */}
            <div>
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Shipment priority
              </h3>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  ["LOW", "NORMAL", "HIGH", "CRITICAL"] as const
                ).map((priority) => (
                  <button
                    key={priority}
                    type="button"
                    onClick={() =>
                      updateField("priority", priority)
                    }
                    className={`rounded-xl border px-3 py-3 text-xs font-bold transition ${
                      form.priority === priority
                        ? "border-cyan-500 bg-cyan-50 text-cyan-800 ring-2 ring-cyan-500/10"
                        : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"
                    }`}
                  >
                    {priority}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-5 sm:flex-row sm:justify-end sm:px-7">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0e7490] px-6 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-900/10 transition hover:bg-[#155e75] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <PackagePlus size={16} />
                  Create shipment
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
