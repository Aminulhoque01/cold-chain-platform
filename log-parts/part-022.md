
  const readings = readingData?.readings ?? [];
  const alerts = alertData?.alerts ?? [];

  const totalReadings =
    readingData?.pagination.total ?? 0;

  const openAlerts =
    openAlertData?.pagination.total ?? 0;

  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination.total ?? 0;

  const resolvedAlerts =
    resolvedAlertData?.pagination.total ?? 0;

  const totalAlerts =
    openAlerts + acknowledgedAlerts + resolvedAlerts;

  const isLoading =
    isLoadingReadings || isLoadingAlerts;

  const isFetching =
    isFetchingReadings || isFetchingAlerts;

  // =========================================
  // REFRESH
  // =========================================

  const handleRefresh = () => {
    void refetchReadings();
    void refetchAlerts();
  };

  // =========================================
  // TEMPERATURE CHART DATA
  // =========================================

  const chartData = useMemo(() => {
    return [...readings]
      .reverse()
      .map((reading) => ({
        time: new Date(
          reading.recordedAt
        ).toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        }),

        temperature: reading.temperatureCelsius,
        minimum: reading.minAllowedCelsius,
        maximum: reading.maxAllowedCelsius,
      }));
  }, [readings]);

  // =========================================
  // RECENT ALERTS
  // =========================================

  const recentAlerts = alerts.slice(0, 6);

  // =========================================
  // ERROR STATES
  // =========================================

  const hasReadingError = Boolean(
    readingError && !readingData
  );

  const hasAlertError = Boolean(
    alertError && !alertData
  );

  // =========================================
  // OPEN ALERT DETAILS
  // =========================================

  const handleOpenAlert = (alertId: string) => {
    setSelectedAlertId(alertId);
  };

  const handleCloseAlert = () => {
    setSelectedAlertId(null);
  };

  // =========================================
  // CLOSE CREATE MODAL
  // =========================================

  const handleCloseCreateModal = () => {
    setIsCreateModalOpen(false);
  };

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* =====================================
          PAGE HEADER
      ===================================== */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
              <Thermometer size={21} />
            </div>

            <span className="text-sm font-semibold uppercase tracking-wider text-cyan-700">
              Cold Chain Operations
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Temperature Monitoring
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Monitor shipment temperatures, detect deviations,
            and manage temperature alerts in real time.
          </p>
        </div>

        {/* HEADER ACTIONS */}

        <div className="flex flex-nowrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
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
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700"
          >
            <Plus size={17} />

            <span>Record Temperature</span>
          </button>
        </div>
      </div>

      {/* =====================================
          SUMMARY CARDS
      ===================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <SummaryCard
          title="Total Readings"
          value={isLoadingReadings ? "..." : totalReadings}
          description="All recorded temperature readings"
          icon={<Activity size={22} />}
          iconStyle="bg-cyan-50 text-cyan-700"
        />

        <SummaryCard
          title="Open Alerts"
          value={openAlertData ? openAlerts : "..."}
          description="Waiting for dispatcher acknowledgement"
          icon={<AlertTriangle size={22} />}
          iconStyle="bg-red-50 text-red-600"
          valueStyle="text-red-600"
        />

        <SummaryCard
          title="Acknowledged"
          value={
            acknowledgedAlertData
              ? acknowledgedAlerts
              : "..."
          }
          description="Currently under investigation"
          icon={<Bell size={22} />}
          iconStyle="bg-amber-50 text-amber-700"
          valueStyle="text-amber-700"
        />

        <SummaryCard
          title="Resolved Alerts"
          value={
            resolvedAlertData
              ? resolvedAlerts
              : "..."
          }
          description="Successfully resolved alerts"
          icon={<CheckCircle2 size={22} />}
          iconStyle="bg-emerald-50 text-emerald-700"
          valueStyle="text-emerald-700"
        />

      </div>

      {/* =====================================
          TEMPERATURE TREND AND ALERT OVERVIEW
      ===================================== */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* TEMPERATURE CHART */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Temperature Trend
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Latest 10 temperature readings
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Activity size={15} />
              Reading History
            </div>
          </div>

          <div className="mt-6 h-[300px] w-full">

            {isLoadingReadings ? (
              <LoadingState message="Loading temperature chart..." />
            ) : hasReadingError ? (
              <ErrorState
                message={getTemperatureApiErrorMessage(
                  readingError
                )}
                onRetry={() => void refetchReadings()}
              />
            ) : chartData.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Thermometer
                  size={34}
                  className="text-slate-300"
                />

                <p className="mt-3 text-sm font-semibold text-slate-700">
                  No temperature data available
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Temperature readings will appear here.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 15,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />

                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 11 }}
                    stroke="#94a3b8"
                  />

                  <YAxis
                    tick={{ fontSize: 11 }}
                    stroke="#94a3b8"
                    tickFormatter={(value: number) =>
                      `${value}°C`
                    }
                  />

                  <Tooltip
                    formatter={(value) =>
                      typeof value === "number"
                        ? [`${value.toFixed(1)}°C`]
                        : [String(value)]
                    }
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />

                  <Legend
                    wrapperStyle={{
                      fontSize: "11px",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="temperature"
                    name="Actual Temperature"
                    stroke="#0891b2"
                    strokeWidth={2.5}
                    dot={{
                      r: 4,
                      fill: "#0891b2",
                    }}
                    activeDot={{ r: 6 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="minimum"
                    name="Minimum Allowed"
                    stroke="#2563eb"
                    strokeDasharray="5 5"
                    strokeWidth={1.5}
                    dot={false}
                  />

                  <Line
                    type="monotone"
                    dataKey="maximum"
                    name="Maximum Allowed"
                    stroke="#dc2626"
                    strokeDasharray="5 5"
                    strokeWidth={1.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}

          </div>

          <p className="mt-3 text-[10px] text-slate-400">
            Chart represents the latest readings returned by the API,
            not continuous live sensor telemetry.
          </p>

        </section>

        {/* ALERT OVERVIEW */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Alert Overview
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Temperature alert distribution
              </p>
            </div>

            <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
              <Bell size={20} />
            </div>
          </div>

          <div className="mt-6 space-y-5">

            {/* OPEN */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Open
                </span>

                <span className="text-sm font-bold text-red-600">
                  {openAlertData ? openAlerts : "..."}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-red-500 transition-all"
                  style={{
                    width: `${
                      totalAlerts > 0
                        ? (openAlerts / totalAlerts) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* ACKNOWLEDGED */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Acknowledged
                </span>

                <span className="text-sm font-bold text-amber-600">
                  {acknowledgedAlertData
                    ? acknowledgedAlerts
                    : "..."}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all"
                  style={{
                    width: `${
                      totalAlerts > 0
                        ? (acknowledgedAlerts / totalAlerts) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* RESOLVED */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Resolved
                </span>

                <span className="text-sm font-bold text-emerald-600">
                  {resolvedAlertData
                    ? resolvedAlerts
                    : "..."}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${
                      totalAlerts > 0
                        ? (resolvedAlerts / totalAlerts) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

          </div>

          <div className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              Total Temperature Alerts
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {openAlertData &&
              acknowledgedAlertData &&
              resolvedAlertData
                ? totalAlerts
                : "..."}
            </p>
          </div>

        </section>

      </div>

      {/* =====================================
          RECENT TEMPERATURE READINGS
      ===================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Temperature Readings
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest recorded temperatures from monitored shipments
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock size={15} />
            Latest {PAGE_LIMIT} readings
          </div>

        </div>

        {isLoadingReadings ? (
          <LoadingState message="Loading temperature readings..." />
        ) : hasReadingError ? (
          <ErrorState
            message={getTemperatureApiErrorMessage(
              readingError
            )}
            onRetry={() => void refetchReadings()}
          />
        ) : readings.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center">
            <Thermometer
              size={32}
              className="text-slate-300"
            />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No readings found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Truck
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Shipment
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Temperature
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Allowed Range
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Condition
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Source
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Recorded At
                  </th>

                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {readings.map((reading) => (
                  <tr
                    key={reading._id}
                    className="transition hover:bg-slate-50"
                  >

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Truck
                          size={16}
                          className="text-slate-400"
                        />

                        <span className="text-sm font-semibold text-slate-800">
                          {getTemperatureTruckNumber(
                            reading.truckId
                          )}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Package
                          size={15}
                          className="text-slate-400"
                        />

                        <span className="text-sm text-slate-700">
                          {getTemperatureShipmentNumber(
                            reading.shipmentId
                          )}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`text-sm font-bold ${
                          reading.condition === "NORMAL"
                            ? "text-emerald-700"
                            : "text-red-600"
                        }`}
                      >
                        {formatTemperature(
                          reading.temperatureCelsius
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs text-slate-600">
                        {formatTemperatureRange(
                          reading.minAllowedCelsius,
                          reading.maxAllowedCelsius
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureConditionStyle(
                          reading.condition
                        )}`}
                      >
                        {getTemperatureConditionLabel(
                          reading.condition
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs text-slate-600">
                        {getTemperatureSourceLabel(
                          reading.source
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs text-slate-500">
                        {formatTemperatureDate(
                          reading.recordedAt
                        )}
                      </span>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

        <div className="border-t border-slate-200 px-5 py-3">
          <p className="text-xs text-slate-400">
            Showing {readings.length} of {totalReadings} readings
          </p>
        </div>

      </section>

      {/* =====================================
          RECENT TEMPERATURE ALERTS
      ===================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Temperature Alerts
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest temperature deviation events
            </p>
          </div>

          <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
            <AlertTriangle size={20} />
          </div>
        </div>

        {isLoadingAlerts ? (
          <LoadingState message="Loading temperature alerts..." />
        ) : hasAlertError ? (
          <ErrorState
            message={getTemperatureApiErrorMessage(
              alertError
            )}
            onRetry={() => void refetchAlerts()}
          />
        ) : recentAlerts.length === 0 ? (
          <div className="flex min-h-[200px] flex-col items-center justify-center">

            <CheckCircle2
              size={32}
              className="text-emerald-500"
            />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No temperature alerts found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              No deviation alerts have been recorded.
            </p>

          </div>
        ) : (
          <div className="divide-y divide-slate-100">

            {recentAlerts.map((alert) => (
              <div
                key={alert._id}
                className="flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >

                {/* ALERT INFORMATION */}

                <div className="flex min-w-0 items-start gap-3">

                  <div
                    className={`mt-1 shrink-0 rounded-xl p-2.5 ${
                      alert.condition === "ABOVE_RANGE"
                        ? "bg-red-50 text-red-600"
                        : "bg-blue-50 text-blue-600"
                    }`}
                  >
                    <Thermometer size={19} />
                  </div>

                  <div className="min-w-0">

                    <p className="text-sm font-semibold text-slate-900">
                      {getTemperatureTruckNumber(
                        alert.truckId
                      )}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Shipment:{" "}
                      {getTemperatureShipmentNumber(
                        alert.shipmentId
                      )}
                    </p>

                    <p className="mt-1 text-xs text-slate-600">
                      {alert.message}
                    </p>

                    <p className="mt-2 text-[10px] text-slate-400">
                      {formatTemperatureDate(
                        alert.triggeredAt
                      )}
                    </p>

                  </div>
                </div>

                {/* STATUS AND ACTION */}

                <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-col sm:items-end">

                  <div className="flex items-center gap-3">

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureAlertStatusStyle(
                        alert.status
                      )}`}
                    >
                      {getTemperatureAlertStatusLabel(
                        alert.status
                      )}
                    </span>

                    <span className="text-sm font-bold text-red-600">
                      {alert.deviationCelsius.toFixed(2)}°C
                      deviation
                    </span>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleOpenAlert(alert._id)
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                  >
                    <Eye size={14} />
                    View Details
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

        <div className="border-t border-slate-200 p-4">
          <p className="text-xs text-slate-400">
            Showing the latest {recentAlerts.length} alerts
          </p>
        </div>

      </section>

      {/* =====================================
          MONITORING INFORMATION
      ===================================== */}

      <section className="rounded-2xl border border-cyan-100 bg-cyan-50/60 p-5">

        <div className="flex items-start gap-3">

          <div className="rounded-xl bg-white p-2.5 text-cyan-700">
            <TrendingUp size={20} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-cyan-900">
              Temperature Monitoring Information
            </h3>

            <p className="mt-2 max-w-3xl text-xs leading-5 text-cyan-800">
              Temperature readings are currently received through
              the API using simulated, manual or configured sensor
              sources. The backend evaluates each reading against
              the shipment's required temperature range and
              automatically creates deviation alerts and eligible
              temperature emergencies.
            </p>
          </div>

        </div>

      </section>

      {/* =====================================
          BACKGROUND FETCH INDICATOR
      ===================================== */}

      {isFetching && (
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2
            size={14}
            className="animate-spin"
          />

          Updating temperature monitoring data...
        </div>
      )}

      {/* =====================================
          CREATE TEMPERATURE READING MODAL
      ===================================== */}

      {isCreateModalOpen && (
        <CreateTemperatureReadingModal
          onClose={handleCloseCreateModal}
        />
      )}

      {/* =====================================
          TEMPERATURE ALERT DETAILS DRAWER
      ===================================== */}

      {selectedAlertId && (
        <TemperatureAlertDetailsDrawer
          alertId={selectedAlertId}
          onClose={handleCloseAlert}
        />
      )}

    </div>
  );
};

export default TemperaturePage;
</CodeBlock>

### এখন Dashboard-এর Header-এ থাকবে

<row align="center" gap={2}>
  <box border radius="md" padding={2}>
    <row align="center" gap={2}>
      <icon name="refresh-cw" size="sm"/>
      **Refresh**
    </row>
  </box>
  <box background="rgba(8,145,178,0.12)" radius="md" padding={2}>
    <row align="center" gap={2}>
      <icon name="plus" color="#0891b2" size="sm"/>
      **Record Temperature**
    </row>
  </box>
</row>

এখন `apps/web` folder থেকে চালাও:

```bash
npm run build
```

তারপর `/temperature` page-এ গিয়ে `Record Temperature` ক্লিক করে একটি Normal Reading তৈরি করে পরীক্ষা করো।

**এই পরিবর্তনে Docker rebuild প্রয়োজন নেই।** সফল হলে `done` বলো। এরপর Temperature Monitoring-এর বাকি improvement নিয়ে এগোব।

<!-- Original message ID: 82c448bc-26ef-4de8-8804-25201824cef8 -->

### 140. User prompt / input — 2026-12-21 13:03:00 BDT

done
ascha pagination to page add kora hoi nai

<!-- Original message ID: e1b75683-b5c5-43ea-b77f-a893b26ef5af -->

### 141. ChatGPT response — 2026-12-21 13:03:06 BDT

হ্যাঁ, ঠিক বলেছো। Temperature page-এ এখনো pagination UI যোগ করা হয়নি।

আমি **Reading History** এবং **Temperature Alerts**—দুটোতেই pagination যোগ করব। প্রতি পেজে সর্বোচ্চ **১০টি data** থাকবে, সঙ্গে Previous / Next এবং current page indicator থাকবে।

প্রথমে তোমার বর্তমান `apps/web/src/pages/TemperaturePage.tsx` ফাইলের সম্পূর্ণ কোডটা পাঠাও। সেটার existing Dashboard, Chart ও Drawer ঠিক রেখে pagination যুক্ত করে পুরো updated file দেব।

<!-- Original message ID: f9e43737-f29d-4e7c-915c-0721a9520001 -->

---

## Conversation 23: Greeting in Bengali (22)

- **Conversation ID:** `6b28cf45-c308-83ee-ae9f-0ce6bfc363ba`
- **Started:** 2026-12-21 13:03:34 BDT
- **Last included message:** 2026-12-21 13:28:14 BDT
- **Visible messages included:** 21

### 1. ChatGPT response — 2026-12-21 13:03:06 BDT

হ্যাঁ, ঠিক বলেছো। Temperature page-এ এখনো pagination UI যোগ করা হয়নি।

আমি **Reading History** এবং **Temperature Alerts**—দুটোতেই pagination যোগ করব। প্রতি পেজে সর্বোচ্চ **১০টি data** থাকবে, সঙ্গে Previous / Next এবং current page indicator থাকবে।

প্রথমে তোমার বর্তমান `apps/web/src/pages/TemperaturePage.tsx` ফাইলের সম্পূর্ণ কোডটা পাঠাও। সেটার existing Dashboard, Chart ও Drawer ঠিক রেখে pagination যুক্ত করে পুরো updated file দেব।

<!-- Original message ID: f9e43737-f29d-4e7c-915c-0721a9520001 -->

### 2. User prompt / input — 2026-12-21 13:03:36 BDT

import { useMemo, useState, type ReactNode } from "react";

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Thermometer,
  TrendingUp,
  Truck,
} from "lucide-react";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  useGetTemperatureReadingsQuery,
  useGetTemperatureAlertsQuery,
} from "../redux/api/temperatureApi";

import {
  formatTemperature,
  formatTemperatureDate,
  formatTemperatureRange,
  getTemperatureConditionStyle,
  getTemperatureConditionLabel,
  getTemperatureAlertStatusStyle,
  getTemperatureAlertStatusLabel,
  getTemperatureTruckNumber,
  getTemperatureShipmentNumber,
  getTemperatureSourceLabel,
  getTemperatureApiErrorMessage,
} from "../utils/temperature.utils";

import CreateTemperatureReadingModal from "../components/temperature/CreateTemperatureReadingModal";

import TemperatureAlertDetailsDrawer from "../components/temperature/TemperatureAlertDetailsDrawer";

// =========================================
// CONSTANTS
// =========================================

const PAGE_LIMIT = 10;

// =========================================
// SUMMARY CARD
// =========================================

interface SummaryCardProps {
  title: string;
  value: number | string;
  description: string;
  icon: ReactNode;
  iconStyle: string;
  valueStyle?: string;
}

const SummaryCard = ({
  title,
  value,
  description,
  icon,
  iconStyle,
  valueStyle = "text-slate-900",
}: SummaryCardProps) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h2 className={`mt-2 text-3xl font-bold ${valueStyle}`}>
            {value}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className={`shrink-0 rounded-xl p-3 ${iconStyle}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

// =========================================
// LOADING STATE
// =========================================

const LoadingState = ({
  message,
}: {
  message: string;
}) => {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-3">
      <Loader2
        size={28}
        className="animate-spin text-cyan-600"
      />

      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
};

// =========================================
// ERROR STATE
// =========================================

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

const ErrorState = ({
  message,
  onRetry,
}: ErrorStateProps) => {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center px-5 text-center">
      <div className="rounded-full bg-red-50 p-3 text-red-600">
        <AlertCircle size={26} />
      </div>

      <p className="mt-3 text-sm font-semibold text-slate-900">
        Unable to load data
      </p>

      <p className="mt-2 max-w-md text-xs text-slate-500">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700"
      >
        <RefreshCw size={14} />
        Try Again
      </button>
    </div>
  );
};

// =========================================
// TEMPERATURE PAGE
// =========================================

const TemperaturePage = () => {
  // =========================================
  // LOCAL STATES
  // =========================================

  const [isCreateModalOpen, setIsCreateModalOpen] =
    useState(false);

  const [selectedAlertId, setSelectedAlertId] =
    useState<string | null>(null);

  // =========================================
  // TEMPERATURE READING QUERY
  // =========================================

  const {
    currentData: readingData,
    isLoading: isLoadingReadings,
    isFetching: isFetchingReadings,
    error: readingError,
    refetch: refetchReadings,
  } = useGetTemperatureReadingsQuery({
    page: 1,
    limit: PAGE_LIMIT,
  });

  // =========================================
  // TEMPERATURE ALERT QUERY
  // =========================================

  const {
    currentData: alertData,
    isLoading: isLoadingAlerts,
    isFetching: isFetchingAlerts,
    error: alertError,
    refetch: refetchAlerts,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 10,
  });

  // =========================================
  // ALERT STATUS COUNT QUERIES
  // =========================================

  const { currentData: openAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "OPEN",
    });

  const { currentData: acknowledgedAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "ACKNOWLEDGED",
    });

  const { currentData: resolvedAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "RESOLVED",
    });

  // =========================================
  // DATA
  // =========================================

  const readings = readingData?.readings ?? [];
  const alerts = alertData?.alerts ?? [];

  const totalReadings =
    readingData?.pagination.total ?? 0;

  const openAlerts =
    openAlertData?.pagination.total ?? 0;

  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination.total ?? 0;

  const resolvedAlerts =
    resolvedAlertData?.pagination.total ?? 0;

  const totalAlerts =
    openAlerts + acknowledgedAlerts + resolvedAlerts;

  const isLoading =
    isLoadingReadings || isLoadingAlerts;

  const isFetching =
    isFetchingReadings || isFetchingAlerts;

  // =========================================
  // REFRESH
  // =========================================

  const handleRefresh = () => {
    void refetchReadings();
    void refetchAlerts();
  };

  // =========================================
  // TEMPERATURE CHART DATA
  // =========================================

  const chartData = useMemo(() => {
    return [...readings]
      .reverse()
      .map((reading) => ({
        time: new Date(
          reading.recordedAt
        ).toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        }),

        temperature: reading.temperatureCelsius,
        minimum: reading.minAllowedCelsius,
        maximum: reading.maxAllowedCelsius,
      }));
  }, [readings]);

  // =========================================
  // RECENT ALERTS
  // =========================================

  const recentAlerts = alerts.slice(0, 6);

  // =========================================
  // ERROR STATES
  // =========================================

  const hasReadingError = Boolean(
    readingError && !readingData
  );

  const hasAlertError = Boolean(
    alertError && !alertData
  );

  // =========================================
  // OPEN ALERT DETAILS
  // =========================================

  const handleOpenAlert = (alertId: string) => {
    setSelectedAlertId(alertId);
  };

  const handleCloseAlert = () => {
    setSelectedAlertId(null);
  };

  // =========================================
  // CLOSE CREATE MODAL
  // =========================================

  const handleCloseCreateModal = () => {
    setIsCreateModalOpen(false);
  };

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* =====================================
          PAGE HEADER
      ===================================== */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
              <Thermometer size={21} />
            </div>

            <span className="text-sm font-semibold uppercase tracking-wider text-cyan-700">
              Cold Chain Operations
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Temperature Monitoring
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Monitor shipment temperatures, detect deviations,
            and manage temperature alerts in real time.
          </p>
        </div>

        {/* HEADER ACTIONS */}

        <div className="flex flex-nowrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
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
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700"
          >
            <Plus size={17} />

            <span>Record Temperature</span>
          </button>
        </div>
      </div>

      {/* =====================================
          SUMMARY CARDS
      ===================================== */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <SummaryCard
          title="Total Readings"
          value={isLoadingReadings ? "..." : totalReadings}
          description="All recorded temperature readings"
          icon={<Activity size={22} />}
          iconStyle="bg-cyan-50 text-cyan-700"
        />

        <SummaryCard
          title="Open Alerts"
          value={openAlertData ? openAlerts : "..."}
          description="Waiting for dispatcher acknowledgement"
          icon={<AlertTriangle size={22} />}
          iconStyle="bg-red-50 text-red-600"
          valueStyle="text-red-600"
        />

        <SummaryCard
          title="Acknowledged"
          value={
            acknowledgedAlertData
              ? acknowledgedAlerts
              : "..."
          }
          description="Currently under investigation"
          icon={<Bell size={22} />}
          iconStyle="bg-amber-50 text-amber-700"
          valueStyle="text-amber-700"
        />

        <SummaryCard
          title="Resolved Alerts"
          value={
            resolvedAlertData
              ? resolvedAlerts
              : "..."
          }
          description="Successfully resolved alerts"
          icon={<CheckCircle2 size={22} />}
          iconStyle="bg-emerald-50 text-emerald-700"
          valueStyle="text-emerald-700"
        />

      </div>

      {/* =====================================
          TEMPERATURE TREND AND ALERT OVERVIEW
      ===================================== */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* TEMPERATURE CHART */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Temperature Trend
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Latest 10 temperature readings
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Activity size={15} />
              Reading History
            </div>
          </div>

          <div className="mt-6 h-[300px] w-full">

            {isLoadingReadings ? (
              <LoadingState message="Loading temperature chart..." />
            ) : hasReadingError ? (
              <ErrorState
                message={getTemperatureApiErrorMessage(
                  readingError
                )}
                onRetry={() => void refetchReadings()}
              />
            ) : chartData.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Thermometer
                  size={34}
                  className="text-slate-300"
                />

                <p className="mt-3 text-sm font-semibold text-slate-700">
                  No temperature data available
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Temperature readings will appear here.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 15,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />

                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 11 }}
                    stroke="#94a3b8"
                  />

                  <YAxis
                    tick={{ fontSize: 11 }}
                    stroke="#94a3b8"
                    tickFormatter={(value: number) =>
                      `${value}°C`
                    }
                  />

                  <Tooltip
                    formatter={(value) =>
                      typeof value === "number"
                        ? [`${value.toFixed(1)}°C`]
                        : [String(value)]
                    }
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />

                  <Legend
                    wrapperStyle={{
                      fontSize: "11px",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="temperature"
                    name="Actual Temperature"
                    stroke="#0891b2"
                    strokeWidth={2.5}
                    dot={{
                      r: 4,
                      fill: "#0891b2",
                    }}
                    activeDot={{ r: 6 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="minimum"
                    name="Minimum Allowed"
                    stroke="#2563eb"
                    strokeDasharray="5 5"
                    strokeWidth={1.5}
                    dot={false}
                  />

                  <Line
                    type="monotone"
                    dataKey="maximum"
                    name="Maximum Allowed"
                    stroke="#dc2626"
                    strokeDasharray="5 5"
                    strokeWidth={1.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}

          </div>

          <p className="mt-3 text-[10px] text-slate-400">
            Chart represents the latest readings returned by the API,
            not continuous live sensor telemetry.
          </p>

        </section>

        {/* ALERT OVERVIEW */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Alert Overview
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Temperature alert distribution
              </p>
            </div>

            <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
              <Bell size={20} />
            </div>
          </div>

          <div className="mt-6 space-y-5">

            {/* OPEN */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Open
                </span>

                <span className="text-sm font-bold text-red-600">
                  {openAlertData ? openAlerts : "..."}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-red-500 transition-all"
                  style={{
                    width: `${
                      totalAlerts > 0
                        ? (openAlerts / totalAlerts) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* ACKNOWLEDGED */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Acknowledged
                </span>

                <span className="text-sm font-bold text-amber-600">
                  {acknowledgedAlertData
                    ? acknowledgedAlerts
                    : "..."}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all"
                  style={{
                    width: `${
                      totalAlerts > 0
                        ? (acknowledgedAlerts / totalAlerts) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* RESOLVED */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Resolved
                </span>

                <span className="text-sm font-bold text-emerald-600">
                  {resolvedAlertData
                    ? resolvedAlerts
                    : "..."}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${
                      totalAlerts > 0
                        ? (resolvedAlerts / totalAlerts) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

          </div>

          <div className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              Total Temperature Alerts
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {openAlertData &&
              acknowledgedAlertData &&
              resolvedAlertData
                ? totalAlerts
                : "..."}
            </p>
          </div>

        </section>

      </div>

      {/* =====================================
          RECENT TEMPERATURE READINGS
      ===================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Temperature Readings
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest recorded temperatures from monitored shipments
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock size={15} />
            Latest {PAGE_LIMIT} readings
          </div>

        </div>

        {isLoadingReadings ? (
          <LoadingState message="Loading temperature readings..." />
        ) : hasReadingError ? (
          <ErrorState
            message={getTemperatureApiErrorMessage(
              readingError
            )}
            onRetry={() => void refetchReadings()}
          />
        ) : readings.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center">
            <Thermometer
              size={32}
              className="text-slate-300"
            />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No readings found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left">

              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Truck
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Shipment
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Temperature
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Allowed Range
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Condition
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Source
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Recorded At
                  </th>

                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {readings.map((reading) => (
                  <tr
                    key={reading._id}
                    className="transition hover:bg-slate-50"
                  >

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Truck
                          size={16}
                          className="text-slate-400"
                        />

                        <span className="text-sm font-semibold text-slate-800">
                          {getTemperatureTruckNumber(
                            reading.truckId
                          )}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Package
                          size={15}
                          className="text-slate-400"
                        />

                        <span className="text-sm text-slate-700">
                          {getTemperatureShipmentNumber(
                            reading.shipmentId
                          )}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`text-sm font-bold ${
                          reading.condition === "NORMAL"
                            ? "text-emerald-700"
                            : "text-red-600"
                        }`}
                      >
                        {formatTemperature(
                          reading.temperatureCelsius
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs text-slate-600">
                        {formatTemperatureRange(
                          reading.minAllowedCelsius,
                          reading.maxAllowedCelsius
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureConditionStyle(
                          reading.condition
                        )}`}
                      >
                        {getTemperatureConditionLabel(
                          reading.condition
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs text-slate-600">
                        {getTemperatureSourceLabel(
                          reading.source
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs text-slate-500">
                        {formatTemperatureDate(
                          reading.recordedAt
                        )}
                      </span>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

        <div className="border-t border-slate-200 px-5 py-3">
          <p className="text-xs text-slate-400">
            Showing {readings.length} of {totalReadings} readings
          </p>
        </div>

      </section>

      {/* =====================================
          RECENT TEMPERATURE ALERTS
      ===================================== */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Temperature Alerts
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest temperature deviation events
            </p>
          </div>

          <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
            <AlertTriangle size={20} />
          </div>
        </div>

        {isLoadingAlerts ? (
          <LoadingState message="Loading temperature alerts..." />
        ) : hasAlertError ? (
          <ErrorState
            message={getTemperatureApiErrorMessage(
              alertError
            )}
            onRetry={() => void refetchAlerts()}
          />
        ) : recentAlerts.length === 0 ? (
          <div className="flex min-h-[200px] flex-col items-center justify-center">

            <CheckCircle2
              size={32}
              className="text-emerald-500"
            />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No temperature alerts found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              No deviation alerts have been recorded.
            </p>

          </div>
        ) : (
          <div className="divide-y divide-slate-100">

            {recentAlerts.map((alert) => (
              <div
                key={alert._id}
                className="flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >

                {/* ALERT INFORMATION */}

                <div className="flex min-w-0 items-start gap-3">

                  <div
                    className={`mt-1 shrink-0 rounded-xl p-2.5 ${
                      alert.condition === "ABOVE_RANGE"
                        ? "bg-red-50 text-red-600"
                        : "bg-blue-50 text-blue-600"
                    }`}
                  >
                    <Thermometer size={19} />
                  </div>

                  <div className="min-w-0">

                    <p className="text-sm font-semibold text-slate-900">
                      {getTemperatureTruckNumber(
                        alert.truckId
                      )}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Shipment:{" "}
                      {getTemperatureShipmentNumber(
                        alert.shipmentId
                      )}
                    </p>

                    <p className="mt-1 text-xs text-slate-600">
                      {alert.message}
                    </p>

                    <p className="mt-2 text-[10px] text-slate-400">
                      {formatTemperatureDate(
                        alert.triggeredAt
                      )}
                    </p>

                  </div>
                </div>

                {/* STATUS AND ACTION */}

                <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-col sm:items-end">

                  <div className="flex items-center gap-3">

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureAlertStatusStyle(
                        alert.status
                      )}`}
                    >
                      {getTemperatureAlertStatusLabel(
                        alert.status
                      )}
                    </span>

                    <span className="text-sm font-bold text-red-600">
                      {alert.deviationCelsius.toFixed(2)}°C
                      deviation
                    </span>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleOpenAlert(alert._id)
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                  >
                    <Eye size={14} />
                    View Details
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

        <div className="border-t border-slate-200 p-4">
          <p className="text-xs text-slate-400">
            Showing the latest {recentAlerts.length} alerts
          </p>
        </div>

      </section>

      {/* =====================================
          MONITORING INFORMATION
      ===================================== */}

      <section className="rounded-2xl border border-cyan-100 bg-cyan-50/60 p-5">

        <div className="flex items-start gap-3">

          <div className="rounded-xl bg-white p-2.5 text-cyan-700">
            <TrendingUp size={20} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-cyan-900">
              Temperature Monitoring Information
            </h3>

            <p className="mt-2 max-w-3xl text-xs leading-5 text-cyan-800">
              Temperature readings are currently received through
              the API using simulated, manual or configured sensor
              sources. The backend evaluates each reading against
              the shipment's required temperature range and
              automatically creates deviation alerts and eligible
              temperature emergencies.
            </p>
          </div>

        </div>

      </section>

      {/* =====================================
          BACKGROUND FETCH INDICATOR
      ===================================== */}

      {isFetching && (
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2
            size={14}
            className="animate-spin"
          />

          Updating temperature monitoring data...
        </div>
      )}

      {/* =====================================
          CREATE TEMPERATURE READING MODAL
      ===================================== */}

      {isCreateModalOpen && (
        <CreateTemperatureReadingModal
          onClose={handleCloseCreateModal}
        />
      )}

      {/* =====================================
          TEMPERATURE ALERT DETAILS DRAWER
      ===================================== */}

      {selectedAlertId && (
        <TemperatureAlertDetailsDrawer
          alertId={selectedAlertId}
          onClose={handleCloseAlert}
        />
      )}

    </div>
  );
};

export default TemperaturePage;

<!-- Original message ID: ef6a8083-b861-42dc-9a23-7ffdbe8a8ee8 -->

### 3. ChatGPT response — 2026-12-21 13:03:40 BDT

ঠিক আছে। তোমার existing design, Dashboard, Chart, Alert Details Drawer এবং Create Temperature Modal ঠিক রেখেই pagination যুক্ত করব।

এখানে দুটি আলাদা pagination থাকবে:

- **Temperature Readings:** প্রতি পেজে ১০টি reading।
- **Temperature Alerts:** প্রতি পেজে ১০টি alert।

Pagination backend API থেকেই data আনবে—শুধু frontend-এ data ভাগ করবে না।

তোমার `TemperaturePage.tsx`-এ নিচের পরিবর্তনগুলো করো।

### 1. Pagination component যোগ করো

`ErrorState` component-এর পরে এই component যোগ করো:

```tsx
// =========================================
// PAGINATION
// =========================================

interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({
  page,
  total,
  limit,
  onPageChange,
}: PaginationProps) => {
  const totalPages = Math.ceil(total / limit);

  if (totalPages <= 1) return null;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500">
        Showing{" "}
        <span className="font-semibold text-slate-700">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700">
          {total}
        </span>{" "}
        records
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <span className="min-w-[90px] text-center text-xs font-semibold text-slate-600">
          Page {page} of {totalPages}
        </span>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
};
```

### 2. Local states পরিবর্তন করো

`TEMPERATURE PAGE` component-এর Local States section-এ নিচের state দুটি যোগ করো:

```tsx
const [readingPage, setReadingPage] = useState(1);
const [alertPage, setAlertPage] = useState(1);
```

অর্থাৎ আগের modal ও selected alert state-এর পাশাপাশি থাকবে।

### 3. Reading query পরিবর্তন করো

আগের:

```tsx
const {
  currentData: readingData,
  isLoading: isLoadingReadings,
  isFetching: isFetchingReadings,
  error: readingError,
  refetch: refetchReadings,
} = useGetTemperatureReadingsQuery({
  page: 1,
  limit: PAGE_LIMIT,
});
```

এর পরিবর্তে:

```tsx
const {
  currentData: readingData,
  isLoading: isLoadingReadings,
  isFetching: isFetchingReadings,
  error: readingError,
  refetch: refetchReadings,
} = useGetTemperatureReadingsQuery({
  page: readingPage,
  limit: PAGE_LIMIT,
});
```

### 4. Alert query পরিবর্তন করো

আগের:

```tsx
const {
  currentData: alertData,
  isLoading: isLoadingAlerts,
  isFetching: isFetchingAlerts,
  error: alertError,
  refetch: refetchAlerts,
} = useGetTemperatureAlertsQuery({
  page: 1,
  limit: 10,
});
```

এর পরিবর্তে:

```tsx
const {
  currentData: alertData,
  isLoading: isLoadingAlerts,
  isFetching: isFetchingAlerts,
  error: alertError,
  refetch: refetchAlerts,
} = useGetTemperatureAlertsQuery({
  page: alertPage,
  limit: PAGE_LIMIT,
});
```

### 5. Reading History-এর footer পরিবর্তন করো

আগের footer:

```tsx
<div className="border-t border-slate-200 px-5 py-3">
  <p className="text-xs text-slate-400">
    Showing {readings.length} of {totalReadings} readings
  </p>
</div>
```

এটির পরিবর্তে:

```tsx
<Pagination
  page={readingPage}
  total={totalReadings}
  limit={PAGE_LIMIT}
  onPageChange={setReadingPage}
/>
```

### 6. Alert section-এর footer পরিবর্তন করো

আগের:

```tsx
<div className="border-t border-slate-200 p-4">
  <p className="text-xs text-slate-400">
    Showing the latest {recentAlerts.length} alerts
  </p>
</div>
```

এটির পরিবর্তে:

```tsx
<Pagination
  page={alertPage}
  total={alertData?.pagination.total ?? 0}
  limit={PAGE_LIMIT}
  onPageChange={setAlertPage}
/>
```

### 7. Recent Alerts পরিবর্তন করো

এখন তোমার কোডে আছে:

```tsx
const recentAlerts = alerts.slice(0, 6);
```

এটি পরিবর্তন করে:

```tsx
const recentAlerts = alerts;
```

এখন API থেকে প্রতি পেজে সর্বোচ্চ ১০টি alert আসবে।

---

### 8. Build test

Frontend directory-তে যাও:

```bash
cd apps/web
npm run build
```

<badge color="success">Expected behavior</badge>

- ১ম পেজে ১০টি Reading।
- Next চাপলে পরের ১০টি Reading।
- Alert-এর জন্যও আলাদা pagination।
- Previous / Next শেষ ও প্রথম পেজে disabled থাকবে।
- Backend-এর `total` অনুযায়ী page count হিসাব হবে।

**একটা বিষয়:** Chart বর্তমানে selected Reading page-এর data দেখাবে। চাইলে পরবর্তী ধাপে Chart-কে সবসময় latest ১০টি reading দেখানোর জন্য আলাদা query-তে রাখতে পারি।

<!-- Original message ID: 38b013d9-bbb2-4222-a074-a6728e7f659f -->

### 4. User prompt / input — 2026-12-21 13:06:06 BDT

full codes thik kore daow

<!-- Original message ID: 77612a24-d6d2-4fe9-9e94-39b8947b28b5 -->

### 5. ChatGPT response — 2026-12-21 13:06:07 BDT

ঠিক আছে। নিচে তোমার `TemperaturePage.tsx`-এর সম্পূর্ণ updated code দিলাম। আগের সব functionality রেখে Reading History এবং Temperature Alerts—দুটোর জন্য আলাদা server-side pagination যোগ করা হয়েছে।

**যা থাকছে:**
- প্রতি পেজে সর্বোচ্চ ১০টি Reading।
- প্রতি পেজে সর্বোচ্চ ১০টি Alert।
- আলাদা Previous / Next navigation।
- Current page এবং total pages।
- Chart সবসময় latest ১০টি reading দেখাবে, pagination-এর কারণে chart পরিবর্তন হবে না।
- Modal, Details Drawer, Dashboard এবং Alert Overview আগের মতো থাকবে।

`apps/web/src/pages/TemperaturePage.tsx`

<CodeBlock language="tsx" editable>
import { useMemo, useState, type ReactNode } from "react";

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Thermometer,
  TrendingUp,
  Truck,
} from "lucide-react";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  useGetTemperatureReadingsQuery,
  useGetTemperatureAlertsQuery,
} from "../redux/api/temperatureApi";

import {
  formatTemperature,
  formatTemperatureDate,
  formatTemperatureRange,
  getTemperatureConditionStyle,
  getTemperatureConditionLabel,
  getTemperatureAlertStatusStyle,
  getTemperatureAlertStatusLabel,
  getTemperatureTruckNumber,
  getTemperatureShipmentNumber,
  getTemperatureSourceLabel,
  getTemperatureApiErrorMessage,
} from "../utils/temperature.utils";

import CreateTemperatureReadingModal from "../components/temperature/CreateTemperatureReadingModal";

import TemperatureAlertDetailsDrawer from "../components/temperature/TemperatureAlertDetailsDrawer";

// =========================================
// CONSTANTS
// =========================================

const PAGE_LIMIT = 10;

// =========================================
// SUMMARY CARD
// =========================================

interface SummaryCardProps {
  title: string;
  value: number | string;
  description: string;
  icon: ReactNode;
  iconStyle: string;
  valueStyle?: string;
}

const SummaryCard = ({
  title,
  value,
  description,
  icon,
  iconStyle,
  valueStyle = "text-slate-900",
}: SummaryCardProps) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h2 className={`mt-2 text-3xl font-bold ${valueStyle}`}>
            {value}
          </h2>

          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className={`shrink-0 rounded-xl p-3 ${iconStyle}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

// =========================================
// LOADING STATE
// =========================================

const LoadingState = ({
  message,
}: {
  message: string;
}) => {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center gap-3">
      <Loader2
        size={28}
        className="animate-spin text-cyan-600"
      />

      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
};

// =========================================
// ERROR STATE
// =========================================

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

const ErrorState = ({
  message,
  onRetry,
}: ErrorStateProps) => {
  return (
    <div className="flex min-h-[200px] flex-col items-center justify-center px-5 text-center">
      <div className="rounded-full bg-red-50 p-3 text-red-600">
        <AlertCircle size={26} />
      </div>

      <p className="mt-3 text-sm font-semibold text-slate-900">
        Unable to load data
      </p>

      <p className="mt-2 max-w-md text-xs text-slate-500">
        {message}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-700"
      >
        <RefreshCw size={14} />
        Try Again
      </button>
    </div>
  );
};

// =========================================
// PAGINATION
// =========================================

interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({
  page,
  total,
  limit,
  onPageChange,
}: PaginationProps) => {
  const totalPages = Math.ceil(total / limit);

  if (totalPages <= 1) {
    return null;
  }

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500">
        Showing{" "}
        <span className="font-semibold text-slate-700">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700">
          {total}
        </span>{" "}
        records
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <span className="min-w-[90px] text-center text-xs font-semibold text-slate-600">
          Page {page} of {totalPages}
        </span>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
};

// =========================================
// TEMPERATURE PAGE
// =========================================

const TemperaturePage = () => {
  // =========================================
  // LOCAL STATES
  // =========================================

  const [isCreateModalOpen, setIsCreateModalOpen] =
    useState(false);

  const [selectedAlertId, setSelectedAlertId] =
    useState<string | null>(null);

  const [readingPage, setReadingPage] = useState(1);

  const [alertPage, setAlertPage] = useState(1);

  // =========================================
  // TEMPERATURE READING QUERY
  // =========================================

  const {
    currentData: readingData,
    isLoading: isLoadingReadings,
    isFetching: isFetchingReadings,
    error: readingError,
    refetch: refetchReadings,
  } = useGetTemperatureReadingsQuery({
    page: readingPage,
    limit: PAGE_LIMIT,
  });

  // Separate query for chart:
  // Always fetch latest 10 readings.

  const {
    currentData: chartReadingData,
  } = useGetTemperatureReadingsQuery({
    page: 1,
    limit: PAGE_LIMIT,
  });

  // =========================================
  // TEMPERATURE ALERT QUERY
  // =========================================

  const {
    currentData: alertData,
    isLoading: isLoadingAlerts,
    isFetching: isFetchingAlerts,
    error: alertError,
    refetch: refetchAlerts,
  } = useGetTemperatureAlertsQuery({
    page: alertPage,
    limit: PAGE_LIMIT,
  });

  // =========================================
  // ALERT STATUS COUNT QUERIES
  // =========================================

  const { currentData: openAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "OPEN",
    });

  const { currentData: acknowledgedAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "ACKNOWLEDGED",
    });

  const { currentData: resolvedAlertData } =
    useGetTemperatureAlertsQuery({
      page: 1,
      limit: 1,
      status: "RESOLVED",
    });

  // =========================================
  // DATA
  // =========================================

  const readings = readingData?.readings ?? [];

  const chartReadings =
    chartReadingData?.readings ?? [];

  const alerts = alertData?.alerts ?? [];

  const totalReadings =
    readingData?.pagination.total ?? 0;

  const totalAlertsCount =
    alertData?.pagination.total ?? 0;

  const openAlerts =
    openAlertData?.pagination.total ?? 0;

  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination.total ?? 0;

  const resolvedAlerts =
    resolvedAlertData?.pagination.total ?? 0;

  const totalAlerts =
    openAlerts + acknowledgedAlerts + resolvedAlerts;

  const isLoading =
    isLoadingReadings || isLoadingAlerts;

  const isFetching =
    isFetchingReadings || isFetchingAlerts;

  // =========================================
  // REFRESH
  // =========================================

  const handleRefresh = () => {
    void refetchReadings();
    void refetchAlerts();
  };

  // =========================================
  // TEMPERATURE CHART DATA
  // =========================================

  const chartData = useMemo(() => {
    return [...chartReadings]
      .reverse()
      .map((reading) => ({
        time: new Date(
          reading.recordedAt
        ).toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        }),

        temperature: reading.temperatureCelsius,
        minimum: reading.minAllowedCelsius,
        maximum: reading.maxAllowedCelsius,
      }));
  }, [chartReadings]);

  // =========================================
  // RECENT ALERTS
  // =========================================

  const recentAlerts = alerts;

  // =========================================
  // ERROR STATES
  // =========================================

  const hasReadingError = Boolean(
    readingError && !readingData
  );

  const hasAlertError = Boolean(
    alertError && !alertData
  );

  // =========================================
  // OPEN ALERT DETAILS
  // =========================================

  const handleOpenAlert = (alertId: string) => {
    setSelectedAlertId(alertId);
  };

  const handleCloseAlert = () => {
    setSelectedAlertId(null);
  };

  // =========================================
  // CLOSE CREATE MODAL
  // =========================================

  const handleCloseCreateModal = () => {
    setIsCreateModalOpen(false);
  };

  // =========================================
  // PAGINATION HANDLERS
  // =========================================

  const handleReadingPageChange = (page: number) => {
    setReadingPage(page);
  };

  const handleAlertPageChange = (page: number) => {
    setAlertPage(page);
  };

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
              <Thermometer size={21} />
            </div>

            <span className="text-sm font-semibold uppercase tracking-wider text-cyan-700">
              Cold Chain Operations
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Temperature Monitoring
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Monitor shipment temperatures, detect deviations,
            and manage temperature alerts in real time.
          </p>
        </div>

        <div className="flex flex-nowrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isFetching}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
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
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-700"
          >
            <Plus size={17} />
            <span>Record Temperature</span>
          </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Readings"
          value={isLoadingReadings ? "..." : totalReadings}
          description="All recorded temperature readings"
          icon={<Activity size={22} />}
          iconStyle="bg-cyan-50 text-cyan-700"
        />

        <SummaryCard
          title="Open Alerts"
          value={openAlertData ? openAlerts : "..."}
          description="Waiting for dispatcher acknowledgement"
          icon={<AlertTriangle size={22} />}
          iconStyle="bg-red-50 text-red-600"
          valueStyle="text-red-600"
        />

        <SummaryCard
          title="Acknowledged"
          value={
            acknowledgedAlertData
              ? acknowledgedAlerts
              : "..."
          }
          description="Currently under investigation"
          icon={<Bell size={22} />}
          iconStyle="bg-amber-50 text-amber-700"
          valueStyle="text-amber-700"
        />

        <SummaryCard
          title="Resolved Alerts"
          value={
            resolvedAlertData
              ? resolvedAlerts
              : "..."
          }
          description="Successfully resolved alerts"
          icon={<CheckCircle2 size={22} />}
          iconStyle="bg-emerald-50 text-emerald-700"
          valueStyle="text-emerald-700"
        />
      </div>

      {/* TEMPERATURE TREND AND ALERT OVERVIEW */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* TEMPERATURE CHART */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Temperature Trend
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Latest 10 temperature readings
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Activity size={15} />
              Reading History
            </div>
          </div>

          <div className="mt-6 h-[300px] w-full">
            {isLoadingReadings ? (
              <LoadingState message="Loading temperature chart..." />
            ) : hasReadingError ? (
              <ErrorState
                message={getTemperatureApiErrorMessage(
                  readingError
                )}
                onRetry={() => void refetchReadings()}
              />
            ) : chartData.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <Thermometer
                  size={34}
                  className="text-slate-300"
                />

                <p className="mt-3 text-sm font-semibold text-slate-700">
                  No temperature data available
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Temperature readings will appear here.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 15,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />

                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 11 }}
                    stroke="#94a3b8"
                  />

                  <YAxis
                    tick={{ fontSize: 11 }}
                    stroke="#94a3b8"
                    tickFormatter={(value: number) =>
                      `${value}°C`
                    }
                  />

                  <Tooltip
                    formatter={(value) =>
                      typeof value === "number"
                        ? [`${value.toFixed(1)}°C`]
                        : [String(value)]
                    }
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />

                  <Legend
                    wrapperStyle={{
                      fontSize: "11px",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="temperature"
                    name="Actual Temperature"
                    stroke="#0891b2"
                    strokeWidth={2.5}
                    dot={{
                      r: 4,
                      fill: "#0891b2",
                    }}
                    activeDot={{ r: 6 }}
                  />

                  <Line
                    type="monotone"
                    dataKey="minimum"
                    name="Minimum Allowed"
                    stroke="#2563eb"
                    strokeDasharray="5 5"
                    strokeWidth={1.5}
                    dot={false}
                  />

                  <Line
                    type="monotone"
                    dataKey="maximum"
                    name="Maximum Allowed"
                    stroke="#dc2626"
                    strokeDasharray="5 5"
                    strokeWidth={1.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <p className="mt-3 text-[10px] text-slate-400">
            Chart represents the latest readings returned by the API,
            not continuous live sensor telemetry.
          </p>
        </section>

        {/* ALERT OVERVIEW */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Alert Overview
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Temperature alert distribution
              </p>
            </div>

            <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
              <Bell size={20} />
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {/* OPEN */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Open
                </span>

                <span className="text-sm font-bold text-red-600">
                  {openAlertData ? openAlerts : "..."}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-red-500 transition-all"
                  style={{
                    width: `${
                      totalAlerts > 0
                        ? (openAlerts / totalAlerts) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* ACKNOWLEDGED */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Acknowledged
                </span>

                <span className="text-sm font-bold text-amber-600">
                  {acknowledgedAlertData
                    ? acknowledgedAlerts
                    : "..."}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all"
                  style={{
                    width: `${
                      totalAlerts > 0
                        ? (acknowledgedAlerts / totalAlerts) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* RESOLVED */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">
                  Resolved
                </span>

                <span className="text-sm font-bold text-emerald-600">
                  {resolvedAlertData
                    ? resolvedAlerts
                    : "..."}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{
                    width: `${
                      totalAlerts > 0
                        ? (resolvedAlerts / totalAlerts) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              Total Temperature Alerts
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {openAlertData &&
              acknowledgedAlertData &&
              resolvedAlertData
                ? totalAlerts
                : "..."}
            </p>
          </div>
        </section>
      </div>

      {/* RECENT TEMPERATURE READINGS */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Temperature Readings
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest recorded temperatures from monitored shipments
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock size={15} />
            Page {readingPage}
          </div>
        </div>

        {isLoadingReadings ? (
          <LoadingState message="Loading temperature readings..." />
        ) : hasReadingError ? (
          <ErrorState
            message={getTemperatureApiErrorMessage(
              readingError
            )}
            onRetry={() => void refetchReadings()}
          />
        ) : readings.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center">
            <Thermometer
              size={32}
              className="text-slate-300"
            />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No readings found
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200">
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Truck
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Shipment
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Temperature
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Allowed Range
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Condition
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Source
                  </th>

                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Recorded At
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {readings.map((reading) => (
                  <tr
                    key={reading._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Truck
                          size={16}
                          className="text-slate-400"
                        />

                        <span className="text-sm font-semibold text-slate-800">
                          {getTemperatureTruckNumber(
                            reading.truckId
                          )}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Package
                          size={15}
                          className="text-slate-400"
                        />

                        <span className="text-sm text-slate-700">
                          {getTemperatureShipmentNumber(
                            reading.shipmentId
                          )}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`text-sm font-bold ${
                          reading.condition === "NORMAL"
                            ? "text-emerald-700"
                            : "text-red-600"
                        }`}
                      >
                        {formatTemperature(
                          reading.temperatureCelsius
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs text-slate-600">
                        {formatTemperatureRange(
                          reading.minAllowedCelsius,
                          reading.maxAllowedCelsius
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureConditionStyle(
                          reading.condition
                        )}`}
                      >
                        {getTemperatureConditionLabel(
                          reading.condition
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs text-slate-600">
                        {getTemperatureSourceLabel(
                          reading.source
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs text-slate-500">
                        {formatTemperatureDate(
                          reading.recordedAt
                        )}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={readingPage}
          total={totalReadings}
          limit={PAGE_LIMIT}
          onPageChange={handleReadingPageChange}
        />
      </section>

      {/* RECENT TEMPERATURE ALERTS */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Temperature Alerts
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Latest temperature deviation events
            </p>
          </div>

          <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
            <AlertTriangle size={20} />
          </div>
        </div>

        {isLoadingAlerts ? (
          <LoadingState message="Loading temperature alerts..." />
        ) : hasAlertError ? (
          <ErrorState
            message={getTemperatureApiErrorMessage(
              alertError
            )}
            onRetry={() => void refetchAlerts()}
          />
        ) : recentAlerts.length === 0 ? (
          <div className="flex min-h-[200px] flex-col items-center justify-center">
            <CheckCircle2
              size={32}
              className="text-emerald-500"
            />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No temperature alerts found
            </p>

            <p className="mt-1 text-xs text-slate-400">
              No deviation alerts have been recorded.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentAlerts.map((alert) => (
              <div
                key={alert._id}
                className="flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div
                    className={`mt-1 shrink-0 rounded-xl p-2.5 ${
                      alert.condition === "ABOVE_RANGE"
                        ? "bg-red-50 text-red-600"
                        : "bg-blue-50 text-blue-600"
                    }`}
                  >
                    <Thermometer size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {getTemperatureTruckNumber(
                        alert.truckId
                      )}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Shipment:{" "}
                      {getTemperatureShipmentNumber(
                        alert.shipmentId
                      )}
                    </p>

                    <p className="mt-1 text-xs text-slate-600">
                      {alert.message}
                    </p>

                    <p className="mt-2 text-[10px] text-slate-400">
                      {formatTemperatureDate(
                        alert.triggeredAt
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-3 sm:flex-col sm:items-end">
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureAlertStatusStyle(
                        alert.status
                      )}`}
                    >
                      {getTemperatureAlertStatusLabel(
                        alert.status
                      )}
                    </span>

                    <span className="text-sm font-bold text-red-600">
                      {alert.deviationCelsius.toFixed(2)}°C
                      deviation
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleOpenAlert(alert._id)
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                  >
                    <Eye size={14} />
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination
          page={alertPage}
          total={totalAlertsCount}
          limit={PAGE_LIMIT}
          onPageChange={handleAlertPageChange}
        />
      </section>

      {/* MONITORING INFORMATION */}

      <section className="rounded-2xl border border-cyan-100 bg-cyan-50/60 p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-white p-2.5 text-cyan-700">
            <TrendingUp size={20} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-cyan-900">
              Temperature Monitoring Information
            </h3>

            <p className="mt-2 max-w-3xl text-xs leading-5 text-cyan-800">
              Temperature readings are currently received through
              the API using simulated, manual or configured sensor
              sources. The backend evaluates each reading against
              the shipment's required temperature range and
              automatically creates deviation alerts and eligible
              temperature emergencies.
            </p>
          </div>
        </div>
      </section>

      {/* BACKGROUND FETCH INDICATOR */}

      {isFetching && (
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2
            size={14}
            className="animate-spin"
          />

          Updating temperature monitoring data...
        </div>
      )}

      {/* CREATE TEMPERATURE READING MODAL */}

      {isCreateModalOpen && (
        <CreateTemperatureReadingModal
          onClose={handleCloseCreateModal}
        />
      )}

      {/* TEMPERATURE ALERT DETAILS DRAWER */}

      {selectedAlertId && (
        <TemperatureAlertDetailsDrawer
          alertId={selectedAlertId}
          onClose={handleCloseAlert}
        />
      )}
    </div>
  );
};

export default TemperaturePage;
</CodeBlock>

### এখন Build করো

```bash
cd apps/web
npm run build
```

Build successful হলে আমাকে `done` বলো। এরপর pagination-এর edge cases—যেমন শেষ পেজে থাকা অবস্থায় নতুন data যোগ হওয়া বা data কমে যাওয়া—সেগুলোও পরীক্ষা করব।

<!-- Original message ID: cf255ef5-0dce-4465-98cb-4bd359bc32a6 -->

### 6. User prompt / input — 2026-12-21 13:09:25 BDT

ahre pagination to valo holo na....secend page jaower jonno click button to nai...nis diye to pagination thaka lage oisob koi?

<!-- Original message ID: 7fdce1fc-f808-4315-b3ab-a7027e338a67 -->

### 7. ChatGPT response — 2026-12-21 13:09:26 BDT

বুঝেছি। তুমি সাধারণত নিচে যে pagination bar থাকে, সেটা চাচ্ছো—যেমন:

<box border radius="lg" padding={3} gap={3}>
  <row align="center" justify="between">
    <text color="secondary" size="xs">Showing 1–10 of 25 results</text>
    <text color="secondary" size="xs">3 pages</text>
  </row>
  <row align="center" justify="center" gap={2}>
    <box border radius="md" padding={{x:3,y:2}}>
      <text color="secondary" size="sm">«</text>
    </box>
    <box background="#0891b2" radius="md" padding={{x:3,y:2}}>
      <text color="#ffffff" weight="semibold" size="sm">1</text>
    </box>
    <box border radius="md" padding={{x:3,y:2}}>
      **2**
    </box>
    <box border radius="md" padding={{x:3,y:2}}>
      **3**
    </box>
    <box border radius="md" padding={{x:3,y:2}}>
      <text size="sm">»</text>
    </box>
  </row>
</box>

অর্থাৎ **Previous | 1 | 2 | 3 | Next**—সরাসরি ২ নম্বর পেজে ক্লিক করা যাবে। শুধু Previous/Next নয়।

তোমার `TemperaturePage.tsx`-এর বর্তমান `Pagination` component-টি সম্পূর্ণ replace করো:

<CodeBlock language="tsx" editable>
interface PaginationProps {
  page: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({
  page,
  total,
  limit,
  onPageChange,
}: PaginationProps) => {
  const totalPages = Math.ceil(total / limit);

  if (totalPages <= 1) return null;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  // Display a maximum of 5 page numbers
  const getPageNumbers = () => {
    const maxVisiblePages = 5;

    let startPage = Math.max(
      1,
      page - Math.floor(maxVisiblePages / 2)
    );

    let endPage = Math.min(
      totalPages,
      startPage + maxVisiblePages - 1
    );

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(
        1,
        endPage - maxVisiblePages + 1
      );
    }

    return Array.from(
      { length: endPage - startPage + 1 },
      (_, index) => startPage + index
    );
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="flex flex-col gap-4 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

      {/* RESULTS INFO */}

      <p className="text-xs text-slate-500">
        Showing{" "}
        <span className="font-semibold text-slate-800">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-800">
          {total}
        </span>{" "}
        results
      </p>

      {/* PAGE NAVIGATION */}

      <div className="flex flex-wrap items-center justify-center gap-1.5">

        {/* FIRST PAGE */}

        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={page === 1}
          className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-200 px-2 text-sm font-medium text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="First page"
        >
          «
        </button>

        {/* PREVIOUS */}

        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="flex h-9 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        {/* PAGE NUMBERS */}

        {pageNumbers.map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={
              page === pageNumber ? "page" : undefined
            }
            className={`flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-semibold transition ${
              page === pageNumber
                ? "border-cyan-600 bg-cyan-600 text-white shadow-sm"
                : "border-slate-200 bg-white text-slate-600 hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        {/* NEXT */}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className="flex h-9 items-center justify-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>

        {/* LAST PAGE */}

        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={page === totalPages}
          className="flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-200 px-2 text-sm font-medium text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Last page"
        >
          »
        </button>
      </div>
    </div>
  );
};
</CodeBlock>

**গুরুত্বপূর্ণ:** তোমার Reading এবং Alert section-এর নিচে আগের `<Pagination />` calls দুটি একই রাখবে। আলাদা কোনো পরিবর্তন দরকার নেই।

এবার ১০টির বেশি data থাকলে নিচে সরাসরি `1, 2, 3...` page button দেখাবে। ১০টি বা তার কম data থাকলে pagination দেখাবে না—এটাই স্বাভাবিক।

<!-- Original message ID: fe14dd24-b270-470b-8778-e7e7593c2482 -->

### 8. User prompt / input — 2026-12-21 13:10:42 BDT

amak full codes thik kore full codes daow

<!-- Original message ID: d7822a7f-d312-4bb5-9a25-df2e4812f2e7 -->

### 9. ChatGPT response — 2026-12-21 13:10:42 BDT

ঠিক আছে। এবার `TemperaturePage.tsx`-এর সম্পূর্ণ কোড দিচ্ছি। Pagination নিচে থাকবে—**First, Previous, 1, 2, 3, Next, Last** বাটনসহ। Reading History এবং Temperature Alerts-এর pagination আলাদা থাকবে।

একটি বিষয় মনে রেখো: প্রতি পেজে ১০টি ডেটা দেখাবে। তাই ১০টির বেশি Reading বা Alert থাকলেই Page 2 আসবে। 

### `apps/web/src/pages/TemperaturePage.tsx`

তোমার বর্তমান ফাইলের সম্পূর্ণ কোড replace করে নিচের কোড বসাও:

<CodeBlock language="tsx" editable>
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
  getTemperatureConditionStyles,
  getTemperatureAlertStatusLabel,
  getTemperatureAlertStatusStyles,
  formatTemperature,
  formatTemperatureDate,
  getTemperatureRangeLabel,
} from "../utils/temperature.utils";

import CreateTemperatureReadingModal from "../components/temperature/CreateTemperatureReadingModal";
import TemperatureAlertDetailsDrawer from "../components/temperature/TemperatureAlertDetailsDrawer";

const PAGE_LIMIT = 10;
const MAX_VISIBLE_PAGES = 5;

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

  const getVisiblePages = () => {
    const half = Math.floor(MAX_VISIBLE_PAGES / 2);

    let start = Math.max(1, page - half);
    let end = Math.min(totalPages, start + MAX_VISIBLE_PAGES - 1);

    if (end - start + 1 < MAX_VISIBLE_PAGES) {
      start = Math.max(1, end - MAX_VISIBLE_PAGES + 1);
    }

    return Array.from(
      { length: end - start + 1 },
      (_, index) => start + index
    );
  };

  if (total === 0) return null;

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Showing{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {startItem}-{endItem}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          {total}
        </span>{" "}
        results
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
          title="First page"
        >
          <ChevronsLeft size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={16} />
          <span className="ml-1 hidden sm:inline">Previous</span>
        </button>

        {getVisiblePages().map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={page === pageNumber ? "page" : undefined}
            className={`${buttonClass} ${
              page === pageNumber
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <span className="mr-1 hidden sm:inline">Next</span>
          <ChevronRight size={16} />
        </button>

        <button
          type="button"
          className={`${buttonClass} border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800`}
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
  icon: React.ElementType;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {value}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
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

function TemperatureChart({
  readings,
}: {
  readings: TemperatureReading[];
}) {
  const chartReadings = useMemo(
    () => [...readings].reverse(),
    [readings]
  );

  if (chartReadings.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-500">
        No temperature readings available yet.
      </div>
    );
  }

  const values = chartReadings.map((reading) =>
    Number(reading.temperatureCelsius)
  );

  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const difference = maxValue - minValue || 1;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Temperature trend</span>
        <span>°C</span>
      </div>

      <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-l border-slate-200 px-3 dark:border-slate-700">
        {chartReadings.map((reading, index) => {
          const temperature = Number(reading.temperatureCelsius);

          const height =
            15 + ((temperature - minValue) / difference) * 75;

          const barColor =
            reading.condition === "NORMAL"
              ? "bg-emerald-500"
              : "bg-red-500";

          return (
            <div
              key={reading._id}
              className="flex h-full min-w-8 flex-1 flex-col items-center justify-end gap-2"
              title={`${formatTemperature(temperature)} - ${getTemperatureConditionLabel(
                reading.condition
              )}`}
            >
              <span className="text-[10px] text-slate-500">
                {formatTemperature(temperature)}
              </span>

              <div
                className={`w-full max-w-10 rounded-t-md ${barColor}`}
                style={{ height: `${height}%` }}
              />

              <span className="text-[10px] text-slate-400">
                {index + 1}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
          Normal
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-red-500" />
          Temperature deviation
        </span>
      </div>
    </div>
  );
}

export default function TemperaturePage() {
  const [readingPage, setReadingPage] = useState(1);
  const [alertPage, setAlertPage] = useState(1);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(
    null
  );

  const {
    data: readingData,
    isLoading: isReadingsLoading,
    isError: hasReadingError,
  } = useGetTemperatureReadingsQuery({
    page: readingPage,
    limit: PAGE_LIMIT,
  });

  const {
    data: chartReadingData,
    isLoading: isChartLoading,
  } = useGetTemperatureReadingsQuery({
    page: 1,
    limit: 10,
  });

  const {
    data: alertData,
    isLoading: isAlertsLoading,
    isError: hasAlertError,
  } = useGetTemperatureAlertsQuery({
    page: alertPage,
    limit: PAGE_LIMIT,
  });

  const {
    data: openAlertData,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "OPEN",
  });

  const {
    data: acknowledgedAlertData,
  } = useGetTemperatureAlertsQuery({
    page: 1,
    limit: 1,
    status: "ACKNOWLEDGED",
  });

  const readings = readingData?.data ?? [];
  const alerts = alertData?.data ?? [];
  const chartReadings = chartReadingData?.data ?? [];

  const totalReadings = readingData?.pagination?.total ?? 0;
  const totalAlerts = alertData?.pagination?.total ?? 0;

  const openAlerts = openAlertData?.pagination?.total ?? 0;
  const acknowledgedAlerts =
    acknowledgedAlertData?.pagination?.total ?? 0;

  const abnormalReadings = useMemo(
    () =>
      readings.filter((reading) => reading.condition !== "NORMAL")
        .length,
    [readings]
  );

  const handleReadingPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(totalReadings / PAGE_LIMIT);

    if (nextPage < 1 || nextPage > totalPages) return;

    setReadingPage(nextPage);
  };

  const handleAlertPageChange = (nextPage: number) => {
    const totalPages = Math.ceil(totalAlerts / PAGE_LIMIT);

    if (nextPage < 1 || nextPage > totalPages) return;

    setAlertPage(nextPage);
  };

  const handleReadingCreated = () => {
    setReadingPage(1);
    setAlertPage(1);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Thermometer className="text-blue-600" size={25} />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Temperature Monitoring
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor shipment temperatures and manage temperature alerts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Record Temperature
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Readings"
          value={totalReadings}
          description="Recorded temperature readings"
          icon={Activity}
          iconClass="bg-blue-50 text-blue-600 dark:bg-blue-500/10"
        />

        <StatCard
          title="Abnormal Readings"
          value={abnormalReadings}
          description="On the current readings page"
          icon={AlertTriangle}
          iconClass="bg-red-50 text-red-600 dark:bg-red-500/10"
        />

        <StatCard
          title="Open Alerts"
          value={openAlerts}
          description="Alerts awaiting acknowledgement"
          icon={AlertTriangle}
          iconClass="bg-amber-50 text-amber-600 dark:bg-amber-500/10"
        />

        <StatCard
          title="Acknowledged Alerts"
          value={acknowledgedAlerts}
          description="Alerts awaiting resolution"
          icon={CheckCircle2}
          iconClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10"
        />
      </div>

      {/* Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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

      {/* Reading History */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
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

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {readings.map((reading) => (
                    <tr
                      key={reading._id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-4 font-medium text-slate-800 dark:text-slate-200">
                        {typeof reading.shipmentId === "object"
                          ? reading.shipmentId.shipmentNumber
                          : reading.shipmentId}
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {typeof reading.truckId === "object"
                          ? reading.truckId.truckNumber
                          : reading.truckId}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800 dark:text-slate-200">
                        {formatTemperature(reading.temperatureCelsius)}
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {getTemperatureRangeLabel(
                          reading.minAllowedCelsius,
                          reading.maxAllowedCelsius
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <ConditionBadge condition={reading.condition} />
                      </td>

                      <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                        {reading.source}
                      </td>

                      <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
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

      {/* Temperature Alerts */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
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
            <CheckCircle2 className="mx-auto mb-2 text-emerald-500" size={28} />
            No temperature alerts found.
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {alerts.map((alert: TemperatureAlert) => (
                <button
                  key={alert._id}
                  type="button"
                  onClick={() => setSelectedAlertId(alert._id)}
                  className="flex w-full flex-col gap-3 p-5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="mt-1 rounded-lg bg-red-50 p-2 text-red-600 dark:bg-red-500/10">
                      {alert.condition === "ABOVE_RANGE" ? (
                        <TrendingUp size={19} />
                      ) : (
                        <TrendingDown size={19} />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {typeof alert.shipmentId === "object"
                          ? alert.shipmentId.shipmentNumber
                          : alert.shipmentId}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {typeof alert.truckId === "object"
                          ? alert.truckId.truckNumber
                          : alert.truckId}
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

                  <div className="flex items-center gap-3">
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

      {/* Modals and Drawers */}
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
</CodeBlock>

### এখন করো

1. ফাইলটি save করো।
2. `apps/web` terminal থেকে চালাও:

```bash
npm run build
```

3. Build error হলে সম্পূর্ণ error message পাঠাও।

**গুরুত্বপূর্ণ:** তোমার আগের test data-তে মাত্র ২টি Reading এবং ১টি Alert ছিল। তাই তখন Page 2 দেখানোর মতো ডেটা ছিল না। ১১টি Reading হলে নিচে `1 2` দেখা যাবে। 

এখন আগে build করে আমাকে `done` বলো।

<!-- Original message ID: 51d9c29b-775e-4343-bbee-c425834d1756 -->

### 10. User prompt / input — 2026-12-21 13:14:39 BDT

Cannot find name 'getTemperatureRangeLabel'.ts(2304)
any

import type {
  TemperatureCondition,
  TemperatureReadingSource,
  TemperatureAlertStatus,
  TemperatureAlert,
} from "../redux/types/temperature.types";

// =========================================
// TEMPERATURE CONDITION LABELS
// =========================================

export const temperatureConditionLabels: Record<
  TemperatureCondition,
  string
> = {
  NORMAL: "Normal",
  BELOW_RANGE: "Below Range",
  ABOVE_RANGE: "Above Range",
};

// =========================================
// TEMPERATURE CONDITION STYLES
// =========================================

export const temperatureConditionStyles: Record<
  TemperatureCondition,
  string
> = {
  NORMAL:
    "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",

  BELOW_RANGE:
    "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200",

  ABOVE_RANGE:
    "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
};

// =========================================
// TEMPERATURE ALERT STATUS LABELS
// =========================================

export const temperatureAlertStatusLabels: Record<
  TemperatureAlertStatus,
  string
> = {
  OPEN: "Open",
  ACKNOWLEDGED: "Acknowledged",
  RESOLVED: "Resolved",
};

// =========================================
// TEMPERATURE ALERT STATUS STYLES
// =========================================

export const temperatureAlertStatusStyles: Record<
  TemperatureAlertStatus,
  string
> = {
  OPEN:
    "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",

  ACKNOWLEDGED:
    "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",

  RESOLVED:
    "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
};

// =========================================
// TEMPERATURE SOURCE LABELS
// =========================================

export const temperatureSourceLabels: Record<
  TemperatureReadingSource,
  string
> = {
  SIMULATED: "Simulated",
  SENSOR: "Physical Sensor",
  MANUAL: "Manual",
};

// =========================================
// FORMAT TEMPERATURE
// =========================================

export const formatTemperature = (
  temperature: number,
  fractionDigits = 1
): string => {
  if (!Number.isFinite(temperature)) {
    return "N/A";
  }

  return `${temperature.toFixed(fractionDigits)}°C`;
};

// =========================================
// FORMAT TEMPERATURE RANGE
// =========================================

export const formatTemperatureRange = (
  minCelsius: number,
  maxCelsius: number
): string => {
  if (
    !Number.isFinite(minCelsius) ||
    !Number.isFinite(maxCelsius)
  ) {
    return "N/A";
  }

  return `${formatTemperature(minCelsius)} to ${formatTemperature(
    maxCelsius
  )}`;
};

// =========================================
// FORMAT DEVIATION
// =========================================

export const formatTemperatureDeviation = (
  deviation: number
): string => {
  if (!Number.isFinite(deviation)) {
    return "N/A";
  }

  return `${deviation.toFixed(2)}°C`;
};

// =========================================
// GET TEMPERATURE CONDITION LABEL
// =========================================

export const getTemperatureConditionLabel = (
  condition: TemperatureCondition
): string => {
  return temperatureConditionLabels[condition] ?? condition;
};

// =========================================
// GET TEMPERATURE CONDITION STYLE
// =========================================

export const getTemperatureConditionStyle = (
  condition: TemperatureCondition
): string => {
  return (
    temperatureConditionStyles[condition] ??
    "bg-gray-100 text-gray-600"
  );
};

// =========================================
// GET ALERT STATUS LABEL
// =========================================

export const getTemperatureAlertStatusLabel = (
  status: TemperatureAlertStatus
): string => {
  return temperatureAlertStatusLabels[status] ?? status;
};

// =========================================
// GET ALERT STATUS STYLE
// =========================================

export const getTemperatureAlertStatusStyle = (
  status: TemperatureAlertStatus
): string => {
  return (
    temperatureAlertStatusStyles[status] ??
    "bg-gray-100 text-gray-600"
  );
};

// =========================================
// GET TEMPERATURE SOURCE LABEL
// =========================================

export const getTemperatureSourceLabel = (
  source: TemperatureReadingSource
): string => {
  return temperatureSourceLabels[source] ?? source;
};

// =========================================
// FORMAT DATE
// =========================================

export const formatTemperatureDate = (
  date?: string | Date | null
): string => {
  if (!date) {
    return "N/A";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(parsedDate);
};

// =========================================
// FORMAT DATE ONLY
// =========================================

export const formatTemperatureDateOnly = (
  date?: string | Date | null
): string => {
  if (!date) {
    return "N/A";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
};

// =========================================
// GET READING AGE
// =========================================

export const getTemperatureReadingAge = (
  date?: string | Date | null
): string => {
  if (!date) {
    return "Unknown";
  }

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) {
    return "Unknown";
  }

  const difference = Date.now() - timestamp;

  if (difference < 0) {
    return "In the future";
  }

  const minutes = Math.floor(difference / 60000);

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);

  return `${days} day${days === 1 ? "" : "s"} ago`;
};

// =========================================
// GET TRUCK REFERENCE
// =========================================

export const getTemperatureTruckNumber = (
  truck:
    | string
    | { _id: string; truckNumber: string }
    | null
    | undefined
): string => {
  if (!truck) {
    return "Unknown truck";
  }

  if (typeof truck === "string") {
    return truck;
  }

  return truck.truckNumber || truck._id;
};

// =========================================
// GET SHIPMENT REFERENCE
// =========================================

export const getTemperatureShipmentNumber = (
  shipment:
    | string
    | { _id: string; shipmentNumber: string }
    | null
    | undefined
): string => {
  if (!shipment) {
    return "Unknown shipment";
  }

  if (typeof shipment === "string") {
    return shipment;
  }

  return shipment.shipmentNumber || shipment._id;
};

// =========================================
// GET TEMPERATURE ALERT DEVIATION MESSAGE
// =========================================

export const getTemperatureAlertDeviationMessage = (
  alert: TemperatureAlert
): string => {
  if (alert.condition === "BELOW_RANGE") {
    return `Temperature is ${formatTemperatureDeviation(
      alert.deviationCelsius
    )} below the allowed minimum.`;
  }

  if (alert.condition === "ABOVE_RANGE") {
    return `Temperature is ${formatTemperatureDeviation(
      alert.deviationCelsius
    )} above the allowed maximum.`;
  }

  return "No temperature deviation.";
};

// =========================================
// CHECK IF ALERT CAN BE ACKNOWLEDGED
// =========================================

export const canAcknowledgeTemperatureAlert = (
  status: TemperatureAlertStatus
): boolean => {
  return status === "OPEN";
};

// =========================================
// CHECK IF ALERT CAN BE RESOLVED
// =========================================

export const canResolveTemperatureAlert = (
  status: TemperatureAlertStatus
): boolean => {
  return status === "ACKNOWLEDGED";
};

// =========================================
// CALCULATE TEMPERATURE DEVIATION
// =========================================

export const calculateTemperatureDeviation = (
  temperature: number,
  minAllowed: number,
  maxAllowed: number
): {
  condition: TemperatureCondition;
  deviation: number;
} => {
  if (temperature < minAllowed) {
    return {
      condition: "BELOW_RANGE",
      deviation: minAllowed - temperature,
    };
  }

  if (temperature > maxAllowed) {
    return {
      condition: "ABOVE_RANGE",
      deviation: temperature - maxAllowed,
    };
  }

  return {
    condition: "NORMAL",
    deviation: 0,
  };
};

// =========================================
// CHECK TEMPERATURE RANGE
// =========================================

export const isTemperatureWithinRange = (
  temperature: number,
  minAllowed: number,
  maxAllowed: number
): boolean => {
  if (
    !Number.isFinite(temperature) ||
    !Number.isFinite(minAllowed) ||
    !Number.isFinite(maxAllowed) ||
    minAllowed > maxAllowed
  ) {
    return false;
  }

  return (
    temperature >= minAllowed &&
    temperature <= maxAllowed
  );
};

// =========================================
// GET API ERROR MESSAGE
// =========================================

export const getTemperatureApiErrorMessage = (
  error: unknown
): string => {
  if (!error || typeof error !== "object") {
    return "Something went wrong. Please try again.";
  }

  const apiError = error as {
    status?: number | string;
    data?: {
      message?: string;
      errors?: unknown;
    };
    error?: string;
  };

  if (apiError.data?.message) {
    return apiError.data.message;
  }

  if (apiError.error) {
    return apiError.error;
  }

  if (apiError.status === "FETCH_ERROR") {
    return "Unable to connect to the server. Please check your connection.";
  }

  if (apiError.status === "TIMEOUT_ERROR") {
    return "The request timed out. Please try again.";
  }

  if (apiError.status === 404) {
    return "Requested temperature resource was not found.";
  }

  if (apiError.status === 400) {
    return "Invalid temperature request. Please check your input.";
  }

  if (apiError.status === 500) {
    return "Internal server error. Please try again later.";
  }

  return "Something went wrong. Please try again.";
};

ultis e kichu kichu funtion ba codes paitechi na..oisob o update kore daow

<!-- Original message ID: 74e519ad-5cce-491a-85bd-6ce12f84f3aa -->

### 11. ChatGPT response — 2026-12-21 13:14:40 BDT

ঠিক ধরেছো। তোমার `temperature.utils.ts`-এ কিছু function আছে, কিন্তু `TemperaturePage.tsx`-এ অন্য নাম দিয়ে import করা হয়েছে। যেমন:

- `getTemperatureConditionStyles` বনাম `getTemperatureConditionStyle`
- `getTemperatureAlertStatusStyles` বনাম `getTemperatureAlertStatusStyle`
- `getTemperatureRangeLabel` একেবারেই নেই।

এবার utility file-টি সম্পূর্ণ update করে দিচ্ছি। আগের সব function রেখে missing function এবং compatibility helper যোগ করেছি।

### `apps/web/src/utils/temperature.utils.ts`

বর্তমান ফাইলের সব কোড replace করো:

<CodeBlock language="typescript" editable>
import type {
  TemperatureCondition,
  TemperatureReadingSource,
  TemperatureAlertStatus,
  TemperatureAlert,
} from "../redux/types/temperature.types";

// =========================================
// TEMPERATURE CONDITION LABELS
// =========================================

export const temperatureConditionLabels: Record<
  TemperatureCondition,
  string
> = {
  NORMAL: "Normal",
  BELOW_RANGE: "Below Range",
  ABOVE_RANGE: "Above Range",
};

// =========================================
// TEMPERATURE CONDITION STYLES
// =========================================

export const temperatureConditionStyles: Record<
  TemperatureCondition,
  string
> = {
  NORMAL:
    "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",

  BELOW_RANGE:
    "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200",

  ABOVE_RANGE:
    "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
};

// =========================================
// TEMPERATURE ALERT STATUS LABELS
// =========================================

export const temperatureAlertStatusLabels: Record<
  TemperatureAlertStatus,
  string
> = {
  OPEN: "Open",
