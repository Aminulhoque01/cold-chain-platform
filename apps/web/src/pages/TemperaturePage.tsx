
import { useMemo, useState } from "react";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Plus,
  RefreshCw,
  Thermometer,
  TrendingDown,
  TrendingUp,
} from "lucide-react";

import {
  useGetTemperatureReadingsQuery,
  useGetTemperatureAlertsQuery,
} from "../redux/api/temperatureApi";

import type {
  TemperatureAlert,
  TemperatureCondition,
  TemperatureReading,
} from "../redux/types/temperature.types";

import {
  getTemperatureConditionLabel,
  getTemperatureAlertStatusLabel,
  formatTemperature,
  formatTemperatureDate,
  getTemperatureConditionStyles,
  getTemperatureAlertStatusStyles,
  getTemperatureRangeLabel,
} from "../utils/temperature.utils";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import CreateTemperatureReadingModal from "../components/temperature/CreateTemperatureReadingModal";
import TemperatureAlertDetailsDrawer from "../components/temperature/TemperatureAlertDetailsDrawer";

const PAGE_LIMIT = 10;
const MAX_VISIBLE_PAGES = 5;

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

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  if (total === 0) return null;

  const half = Math.floor(MAX_VISIBLE_PAGES / 2);

  let start = Math.max(1, page - half);
  let end = Math.min(totalPages, start + MAX_VISIBLE_PAGES - 1);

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
            aria-current={page === pageNumber ? "page" : undefined}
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
// CONDITION BADGE
// =========================================

function ConditionBadge({
  condition,
}: {
  condition: TemperatureCondition;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureConditionStyles(
        condition
      )}`}
    >
      {getTemperatureConditionLabel(condition)}
    </span>
  );
}

// =========================================
// ALERT STATUS BADGE
// =========================================

function AlertStatusBadge({
  status,
}: {
  status: TemperatureAlert["status"];
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureAlertStatusStyles(
        status
      )}`}
    >
      {getTemperatureAlertStatusLabel(status)}
    </span>
  );
}

// =========================================
// REFERENCE HELPERS
// =========================================

function getShipmentNumber(
  shipmentId: TemperatureReading["shipmentId"]
): string {
  return typeof shipmentId === "object"
    ? shipmentId.shipmentNumber
    : shipmentId;
}

function getTruckNumber(
  truckId: TemperatureReading["truckId"]
): string {
  return typeof truckId === "object"
    ? truckId.truckNumber
    : truckId;
}

function getAlertShipmentNumber(
  shipmentId: TemperatureAlert["shipmentId"]
): string {
  return typeof shipmentId === "object"
    ? shipmentId.shipmentNumber
    : shipmentId;
}

function getAlertTruckNumber(
  truckId: TemperatureAlert["truckId"]
): string {
  return typeof truckId === "object"
    ? truckId.truckNumber
    : truckId;
}

// =========================================
// TEMPERATURE CHART
// =========================================


function TemperatureChart({
  readings,
}: {
  readings: TemperatureReading[];
}) {
  const chartData = useMemo(
    () =>
      [...readings]
        .reverse()
        .map((reading, index) => ({
          name: `#${index + 1}`,
          temperature: Number(reading.temperatureCelsius),
          condition: reading.condition,
          recordedAt: formatTemperatureDate(reading.recordedAt),
        })),
    [readings]
  );

  if (chartData.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        No temperature readings available yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Temperature trend</span>
        <span>°C</span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 15, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e2e8f0"
              vertical={false}
            />

            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={{ stroke: "#cbd5e1" }}
              tickLine={false}
            />

            <YAxis
              domain={["auto", "auto"]}
              tick={{ fontSize: 11, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
              width={45}
              tickFormatter={(value) => `${value}°`}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "10px",
                fontSize: "12px",
              }}
              labelStyle={{
                color: "#334155",
                fontWeight: 600,
              }}
              formatter={(value) => [
                `${formatTemperature(Number(value))}`,
                "Temperature",
              ]}
              labelFormatter={(label, payload) =>
                payload?.[0]?.payload?.recordedAt || label
              }
            />

            <Line
              type="monotone"
              dataKey="temperature"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{
                r: 4,
                fill: "#2563eb",
                stroke: "#ffffff",
                strokeWidth: 2,
              }}
              activeDot={{
                r: 7,
                fill: "#2563eb",
                stroke: "#dbeafe",
                strokeWidth: 4,
              }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-5 rounded bg-blue-600" />
          Temperature trend
        </span>
      </div>
    </div>
  );
}

// =========================================
// MAIN PAGE
// =========================================

export default function TemperaturePage() {
  const [readingPage, setReadingPage] = useState(1);
  const [alertPage, setAlertPage] = useState(1);

  const [isCreateModalOpen, setIsCreateModalOpen] =
    useState(false);

  const [selectedAlertId, setSelectedAlertId] =
    useState<string | null>(null);

  // READINGS
  const {
    data: readingData,
    isLoading: isReadingsLoading,
    isError: hasReadingError,
    isFetching: isReadingsFetching,
    refetch: refetchReadings,
  } = useGetTemperatureReadingsQuery({
    page: readingPage,
    limit: PAGE_LIMIT,
  });

  // CHART
  const {
    data: chartReadingData,
    isLoading: isChartLoading,
    refetch: refetchChart,
  } = useGetTemperatureReadingsQuery({
    page: 1,
    limit: 10,
  });

  // ALERTS
  const {
    data: alertData,
    isLoading: isAlertsLoading,
    isError: hasAlertError,
    isFetching: isAlertsFetching,
    refetch: refetchAlerts,
  } = useGetTemperatureAlertsQuery({
    page: alertPage,
    limit: PAGE_LIMIT,
  });

  // OPEN ALERT COUNT
  const {
    data: openAlertData,
    refetch: refetchOpenAlerts,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "OPEN",
  });

  // ACKNOWLEDGED ALERT COUNT
  const {
    data: acknowledgedAlertData,
    refetch: refetchAcknowledgedAlerts,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "ACKNOWLEDGED",
  });

  // RESPONSE DATA
  const readings = readingData?.readings ?? [];
  const alerts = alertData?.alerts ?? [];
  const chartReadings = chartReadingData?.readings ?? [];

  const totalReadings =
    readingData?.pagination?.total ?? 0;

  const totalAlerts =
    alertData?.pagination?.total ?? 0;

  const openAlerts =
    openAlertData?.pagination?.total ?? 0;

  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination?.total ?? 0;

  const abnormalReadings = useMemo(
    () =>
      readings.filter(
        (reading) => reading.condition !== "NORMAL"
      ).length,
    [readings]
  );

  // REFRESH ALL DATA
  const handleRefresh = () => {
    refetchReadings();
    refetchChart();
    refetchAlerts();
    refetchOpenAlerts();
    refetchAcknowledgedAlerts();
  };

  const isRefreshing =
    isReadingsFetching || isAlertsFetching;

  // PAGINATION HANDLERS
  const handleReadingPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(
      totalReadings / PAGE_LIMIT
    );

    if (nextPage < 1 || nextPage > totalPages) return;

    setReadingPage(nextPage);
  };

  const handleAlertPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(
      totalAlerts / PAGE_LIMIT
    );

    if (nextPage < 1 || nextPage > totalPages) return;

    setAlertPage(nextPage);
  };

  // AFTER READING CREATED
  const handleReadingCreated = () => {
    setReadingPage(1);
    setAlertPage(1);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* HEADER */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Thermometer className="text-blue-600" size={25} />

            <h1 className="text-2xl font-bold text-slate-900">
              Temperature Monitoring
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Monitor shipment temperatures and manage temperature alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={17}
              className={isRefreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Record Temperature
          </button>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Readings"
          value={totalReadings}
          description="Recorded temperature readings"
          icon={Activity}
          iconClass="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Abnormal Readings"
          value={abnormalReadings}
          description="On the current readings page"
          icon={AlertTriangle}
          iconClass="bg-red-50 text-red-600"
        />

        <StatCard
          title="Open Alerts"
          value={openAlerts}
          description="Alerts awaiting acknowledgement"
          icon={AlertTriangle}
          iconClass="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Acknowledged Alerts"
          value={acknowledgedAlerts}
          description="Alerts awaiting resolution"
          icon={CheckCircle2}
          iconClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* CHART */}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Temperature Trend
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest 10 temperature readings
            </p>
          </div>

          <TrendingUp className="text-blue-600" size={21} />
        </div>

        {isChartLoading ? (
          <div className="flex h-56 items-center justify-center text-sm text-slate-500">
            Loading chart...
          </div>
        ) : (
          <TemperatureChart readings={chartReadings} />
        )}
      </section>

      {/* READING HISTORY */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Temperature Reading History
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest recorded temperature readings
            </p>
          </div>

          <span className="text-sm font-medium text-slate-500">
            Total: {totalReadings}
          </span>
        </div>

        {isReadingsLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading temperature readings...
          </div>
        ) : hasReadingError ? (
          <div className="p-10 text-center text-sm text-red-500">
            Failed to load temperature readings.
          </div>
        ) : readings.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No temperature readings found.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Shipment</th>
                    <th className="px-5 py-3">Truck</th>
                    <th className="px-5 py-3">Temperature</th>
                    <th className="px-5 py-3">Required Range</th>
                    <th className="px-5 py-3">Condition</th>
                    <th className="px-5 py-3">Source</th>
                    <th className="px-5 py-3">Recorded At</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {readings.map((reading) => (
                    <tr
                      key={reading._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {getShipmentNumber(reading.shipmentId)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getTruckNumber(reading.truckId)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {formatTemperature(reading.temperatureCelsius)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getTemperatureRangeLabel(
                          reading.minAllowedCelsius,
                          reading.maxAllowedCelsius
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <ConditionBadge condition={reading.condition} />
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {reading.source}
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatTemperatureDate(reading.recordedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={readingPage}
              total={totalReadings}
              limit={PAGE_LIMIT}
              onPageChange={handleReadingPageChange}
            />
          </>
        )}
      </section>

      {/* TEMPERATURE ALERTS */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">
              Temperature Alerts
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Review and manage temperature deviation alerts
            </p>
          </div>

          <span className="text-sm font-medium text-slate-500">
            Total: {totalAlerts}
          </span>
        </div>

        {isAlertsLoading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading temperature alerts...
          </div>
        ) : hasAlertError ? (
          <div className="p-10 text-center text-sm text-red-500">
            Failed to load temperature alerts.
          </div>
        ) : alerts.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            <CheckCircle2
              className="mx-auto mb-2 text-emerald-500"
              size={28}
            />
            No temperature alerts found.
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100">
              {alerts.map((alert) => (
                <button
                  key={alert._id}
                  type="button"
                  onClick={() => setSelectedAlertId(alert._id)}
                  className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-1 rounded-lg bg-red-50 p-2 text-red-600">
                      {alert.condition === "ABOVE_RANGE" ? (
                        <TrendingUp size={19} />
                      ) : (
                        <TrendingDown size={19} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800">
                        {getAlertShipmentNumber(alert.shipmentId)}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {getAlertTruckNumber(alert.truckId)}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatTemperature(alert.temperatureCelsius)}
                        {" · "}
                        Deviation:{" "}
                        {formatTemperature(alert.deviationCelsius)}
                      </p>

                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={12} />
                        {formatTemperatureDate(alert.triggeredAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <ConditionBadge condition={alert.condition} />

                    <AlertStatusBadge status={alert.status} />

                    <ChevronRight
                      size={18}
                      className="text-slate-400"
                    />
                  </div>
                </button>
              ))}
            </div>

            <Pagination
              page={alertPage}
              total={totalAlerts}
              limit={PAGE_LIMIT}
              onPageChange={handleAlertPageChange}
            />
          </>
        )}
      </section>

      {/* MODALS */}

      {isCreateModalOpen && (
        <CreateTemperatureReadingModal
          onClose={() => setIsCreateModalOpen(false)}
          onCreated={handleReadingCreated}
        />
      )}

      {selectedAlertId && (
        <TemperatureAlertDetailsDrawer
          alertId={selectedAlertId}
          onClose={() => setSelectedAlertId(null)}
        />
      )}
    </div>
  );
}
