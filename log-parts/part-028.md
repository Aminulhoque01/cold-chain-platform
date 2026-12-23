                className="text-emerald-600"
              />
            )}

            <span
              className={`text-[11px] font-semibold ${
                isError
                  ? "text-red-700"
                  : isLoading
                    ? "text-amber-700"
                    : "text-emerald-700"
              }`}
            >
              {isError
                ? "Backend unavailable"
                : isLoading
                  ? "Loading live data"
                  : "Live data connected"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </section>

      {/* =====================================
          ERROR MESSAGE
      ===================================== */}

      {isError && (
        <section className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle
            size={19}
            className="mt-0.5 shrink-0 text-red-600"
          />

          <div>
            <p className="text-sm font-semibold text-red-800">
              Unable to load dashboard data
            </p>

            <p className="mt-1 text-xs leading-5 text-red-700">
              Check whether the Dashboard API route is registered
              and the backend is running.
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-2 text-xs font-bold text-red-800 underline"
            >
              Retry request
            </button>
          </div>
        </section>
      )}

      {/* =====================================
          HERO
      ===================================== */}

      <section className="relative isolate overflow-hidden rounded-[26px] bg-[#101e32] shadow-xl shadow-slate-900/10">
        <div className="pointer-events-none absolute -right-20 -top-36 h-[400px] w-[400px] rounded-full border border-cyan-300/10" />

        <div className="pointer-events-none absolute -right-5 -top-20 h-[310px] w-[310px] rounded-full border border-cyan-300/[0.08]" />

        <div className="pointer-events-none absolute -bottom-48 left-[38%] h-[400px] w-[400px] rounded-full bg-cyan-500/[0.07] blur-3xl" />

        <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:p-10">
          {/* Hero copy */}

          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.08] px-3 py-1.5">
              <Snowflake size={14} className="text-cyan-300" />

              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-200">
                Intelligent cold-chain operations
              </span>
            </div>

            <h2 className="mt-6 text-balance text-[30px] font-bold leading-[1.2] tracking-tight text-white sm:text-[38px]">
              Keep cargo moving.
              <span className="block text-cyan-300">
                Keep every pallet protected.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300">
              Manage temperature-controlled shipments,
              optimize pallet-level truck capacity and
              coordinate emergency rescue workflows from
              one operational console.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/shipments"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 hover:bg-cyan-300"
              >
                Manage shipments
                <ArrowRight size={16} />
              </Link>

              <Link
                to="/emergencies"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Emergency center
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          {/* Hero visual */}

          <div className="relative mx-auto w-full max-w-[430px]">
            <div className="absolute inset-5 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative rounded-[24px] border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Platform workflow
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Cargo movement
                  </p>
                </div>

                <div className="rounded-xl border border-cyan-300/20 bg-cyan-300/10 p-2.5 text-cyan-300">
                  <Activity size={19} />
                </div>
              </div>

              <div className="mt-7 grid grid-cols-[1fr_44px_1fr] items-center gap-2">
                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                  <MapPin size={19} className="text-cyan-300" />

                  <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Origin
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Hub A
                  </p>
                </div>

                <div className="flex justify-center text-cyan-300">
                  <ArrowRight size={22} />
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                  <MapPin size={19} className="text-emerald-300" />

                  <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Destination
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Hub B
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck size={17} className="text-cyan-300" />

                    <span className="text-xs font-semibold text-slate-200">
                      Fleet availability
                    </span>
                  </div>

                  <span className="text-sm font-bold text-cyan-300">
                    {formatNumber(summary?.trucks.available)}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div
                      key={index}
                      className={`h-2.5 flex-1 rounded-full ${
                        summary &&
                        index <
                          Math.min(
                            8,
                            summary.trucks.available
                          )
                          ? "bg-cyan-400"
                          : "bg-slate-700"
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-2 text-[10px] text-slate-400">
                  Available trucks · {formatNumber(summary?.trucks.total)} total fleet
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300/10 bg-emerald-300/[0.06] px-3 py-2.5">
                <ShieldCheck
                  size={16}
                  className="shrink-0 text-emerald-300"
                />

                <p className="text-[10px] font-medium text-emerald-100">
                  Capacity-safe allocation and controlled rescue workflow
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================
          OPERATIONAL METRICS
      ===================================== */}

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Operational metrics
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Global statistics across your cold-chain operations.
            </p>
          </div>

          {data?.generatedAt && (
            <span className="hidden text-[10px] text-slate-400 sm:block">
              Updated: {formatDate(data.generatedAt)}
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <MetricCard
              key={metric.label}
              metric={metric}
            />
          ))}
        </div>
      </section>

      {/* =====================================
          QUICK GLOBAL COUNTS
      ===================================== */}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {quickCounts.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="text-[11px] font-semibold text-slate-500">
                  {item.label}
                </p>

                <p className="mt-2 text-xl font-bold text-slate-900">
                  {formatNumber(item.value)}
                </p>
              </div>

              <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </section>

      {/* =====================================
          SHIPMENT STATUS BREAKDOWN
      ===================================== */}

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Shipment Overview"
            description="Global shipment status breakdown"
            icon={Package}
          />

          <div className="space-y-4">
            {[
              {
                label: "Pending",
                value: summary?.shipments.pending,
                color: "bg-amber-500",
              },
              {
                label: "Booked",
                value: summary?.shipments.booked,
                color: "bg-blue-500",
              },
              {
                label: "In Transit",
                value: summary?.shipments.inTransit,
                color: "bg-cyan-500",
              },
              {
                label: "Disrupted",
                value: summary?.shipments.disrupted,
                color: "bg-red-500",
              },
              {
                label: "Delivered",
                value: summary?.shipments.delivered,
                color: "bg-emerald-500",
              },
              {
                label: "Cancelled",
                value: summary?.shipments.cancelled,
                color: "bg-slate-400",
              },
            ].map((item) => {
              const total = summary?.shipments.total ?? 0;

              const percentage =
                total > 0 && typeof item.value === "number"
                  ? (item.value / total) * 100
                  : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600">
                      {item.label}
                    </span>

                    <span className="text-xs font-bold tabular-nums text-slate-900">
                      {formatNumber(item.value)}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Emergency overview */}

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Emergency Overview"
            description="Global emergency status breakdown"
            icon={AlertTriangle}
          />

          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: "Total Emergencies",
                value: summary?.emergencies.total,
                color: "bg-slate-100 text-slate-700",
              },
              {
                label: "Active",
                value: summary?.emergencies.active,
                color: "bg-blue-50 text-blue-700",
              },
              {
                label: "Critical",
                value: summary?.emergencies.critical,
                color: "bg-red-50 text-red-700",
              },
              {
                label: "Action Required",
                value: summary?.emergencies.actionRequired,
                color: "bg-amber-50 text-amber-700",
              },
              {
                label: "Reported",
                value: summary?.emergencies.reported,
                color: "bg-cyan-50 text-cyan-700",
              },
              {
                label: "Investigating",
                value: summary?.emergencies.investigating,
                color: "bg-violet-50 text-violet-700",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 p-4"
              >
                <p className="text-[10px] font-semibold text-slate-500">
                  {item.label}
                </p>

                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {formatNumber(item.value)}
                </p>

                <span
                  className={`mt-2 inline-flex rounded-full px-2 py-1 text-[9px] font-semibold ${item.color}`}
                >
                  Global count
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================
          RECENT OPERATIONAL RECORDS
      ===================================== */}

      <section className="grid gap-5 xl:grid-cols-2">
        <RecentShipments
          shipments={recent?.shipments ?? []}
        />

        <RecentEmergencies
          emergencies={recent?.emergencies ?? []}
        />

        <RecentTemperatureAlerts
          alerts={recent?.temperatureAlerts ?? []}
        />

        <RecentActivities
          activities={recent?.activities ?? []}
        />
      </section>

      {/* =====================================
          WORKFLOW & TEMPERATURE PROFILES
      ===================================== */}

      <section className="grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
        {/* Workflow */}

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Core operational workflow
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                From booking to emergency recovery.
              </p>
            </div>

            <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
              <Workflow size={18} />
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-5 md:grid-cols-4">
            {workflowSteps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                    <Icon size={21} />
                  </div>

                  <p className="mt-4 text-[10px] font-bold tracking-[0.12em] text-cyan-700">
                    STEP {step.number}
                  </p>

                  <h3 className="mt-1 text-sm font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-1 text-[11px] leading-5 text-slate-500">
                    {step.description}
                  </p>

                  {index !== workflowSteps.length - 1 && (
                    <ArrowRight
                      size={15}
                      className="absolute right-1 top-4 hidden text-slate-300 md:block"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Temperature profiles */}

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Temperature profiles
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Supported cold-chain examples.
              </p>
            </div>

            <div className="rounded-xl bg-cyan-50 p-2 text-cyan-700">
              <Thermometer size={18} />
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-cyan-100 bg-cyan-50/70 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Snowflake size={17} className="text-cyan-700" />

                  <span className="text-xs font-bold text-slate-800">
                    Frozen cargo
                  </span>
                </div>

                <span className="text-sm font-bold text-cyan-800">
                  -20°C
                </span>
              </div>

              <p className="mt-2 text-[10px] text-slate-500">
                Example frozen transport temperature.
              </p>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Thermometer size={17} className="text-emerald-700" />

                  <span className="text-xs font-bold text-slate-800">
                    Chilled cargo
                  </span>
                </div>

                <span className="text-sm font-bold text-emerald-800">
                  2–8°C
                </span>
              </div>

              <p className="mt-2 text-[10px] text-slate-500">
                Example chilled transport temperature range.
              </p>
            </div>

            <Link
              to="/temperature"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-600 transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
            >
              Open Temperature Monitoring
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================
          QUICK ACCESS
      ===================================== */}

      <section>
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Quick access
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Jump directly into an operational workspace.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.path}
                to={action.path}
                className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-cyan-200 hover:shadow-lg hover:shadow-slate-200/50"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${action.bg} ${action.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-600"
                  />
                </div>

                <h3 className="mt-5 text-sm font-bold text-slate-900">
                  {action.title}
                </h3>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* =====================================
          FOOTER
      ===================================== */}

      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-600">
            <Zap size={19} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Live dashboard integration
            </h3>

            <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
              Global operational statistics and recent system
              activities are retrieved from the Dashboard Summary API.
              Data refreshes automatically every 60 seconds.
            </p>
          </div>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-emerald-50 px-3 py-2 text-[10px] font-semibold text-emerald-700 sm:self-center">
          <CheckCircle2 size={14} />
          Live data integration
        </div>
      </section>
    </div>
  );
}
</CodeBlock>

### Step 4: Build test

`apps/web` folder থেকে:

```bash
npm run build
```

**একটি গুরুত্বপূর্ণ বিষয়:** Backend-এর `app.ts`-এ dashboard router এখনো register করা হয়নি। তাই Frontend build successful হলেও API request চালানোর আগে এই registration লাগবে:

```ts
import dashboardRoutes from "./modules/dashboard/dashboard.routes";

app.use("/api/dashboard", dashboardRoutes);
```

তোমার actual `app.ts` structure দেখে পরবর্তী ধাপে এটি সঠিক জায়গায় বসাব।

আরেকটি বিষয়: Dashboard API-এর recent Rescue Plans বর্তমানে `summary`-তে ব্যবহার করা হয়নি; তবে data type ও API response-এ রয়েছে। পরবর্তীতে Rescue Activity section-ও যুক্ত করা যাবে।

এখন আগে Frontend build-এর result জানাও।

<!-- Original message ID: bfb6dfe6-0385-48ef-a549-40ea2e0c2281 -->

### 102. User prompt / input — 2026-12-21 19:11:58 BDT

npm run build

> web@0.0.0 build
> tsc -b && vite build

src/components/emergencies/CreateEmergencyModal.tsx:93:39 - error TS2339: Property 'filter' does not exist on type 'ShipmentListResult | never[]'.
  Property 'filter' does not exist on type 'ShipmentListResult'.

93   const eligibleShipments = shipments.filter(
                                         ~~~~~~

src/components/emergencies/CreateEmergencyModal.tsx:94:6 - error TS7006: Parameter 'shipment' implicitly has an 'any' type.

94     (shipment) =>
        ~~~~~~~~

src/components/emergencies/CreateEmergencyModal.tsx:102:8 - error TS7006: Parameter 'shipment' implicitly has an 'any' type.

102       (shipment) => shipment._id === shipmentId
           ~~~~~~~~

src/components/emergencies/CreateEmergencyModal.tsx:340:43 - error TS7006: Parameter 'shipment' implicitly has an 'any' type.

340                   {eligibleShipments.map((shipment) => (
                                              ~~~~~~~~


Found 4 errors.

npm error Lifecycle script `build` failed with error:
npm error code 2
npm error path D:\cold-chain-platform\apps\web
npm error workspace web@0.0.0
npm error location D:\cold-chain-platform\apps\web
npm error command failed
npm error command C:\Windows\system32\cmd.exe /d /s /c tsc -b && vite build

ma@DESKTOP-UUQG636 MINGW64 /d/cold-chain-platform/apps/web (main)
$ npm run build

> web@0.0.0 build
> tsc -b && vite build

vite v8.4.4 building client environment for production...
✓ 2868 modules transformed.
computing gzip size...
dist/index.html                     0.45 kB │ gzip:   0.29 kB
dist/assets/index-BUbCrwLI.css     60.72 kB │ gzip:  10.72 kB
dist/assets/index-BiS-bUK6.js   1,021.21 kB │ gzip: 273.17 kB

[plugin builtin:vite-reporter] 
(!) Some chunks are larger than 500 kB after minification. Consider:
- Using dynamic import() to code-split the application
- Use build.rolldownOptions.output.codeSplitting to improve chunking: https://rolldown.rs/reference/OutputOptions.codeSplitting
- Adjust chunk size limit for this warning via build.chunkSizeWarningLimit.
✓ built in 5.86s

ma@DESKTOP-UUQG636 MINGW64 /d/cold-chain-platform/apps/web (main)
$ npm run dev

> web@0.0.0 dev
> vite


  VITE v8.4.4  ready in 1010 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
7:02:46 PM [vite] (client) hmr update /src/pages/DashboardPage.tsx, /src/index.css
7:02:47 PM [vite] (client) hmr update /src/pages/DashboardPage.tsx, /src/index.css (x2)

ma@DESKTOP-UUQG636 MINGW64 /d/cold-chain-platform/apps/web (main)
$ npm run build

> web@0.0.0 build
> tsc -b && vite build

src/pages/DashboardPage.tsx:11:3 - error TS6133: 'CalendarDays' is declared but its value is never read.

11   CalendarDays,
     ~~~~~~~~~~~~

src/pages/DashboardPage.tsx:14:3 - error TS6133: 'Clock3' is declared but its value is never read.

14   Clock3,
     ~~~~~~

src/pages/DashboardPage.tsx:25:3 - error TS6133: 'User' is declared but its value is never read.

25   User,
     ~~~~

src/pages/DashboardPage.tsx:328:27 - error TS7006: Parameter 'shipment' implicitly has an 'any' type.

328           {shipments.map((shipment) => (
                              ~~~~~~~~

src/pages/DashboardPage.tsx:404:29 - error TS7006: Parameter 'emergency' implicitly has an 'any' type.

404           {emergencies.map((emergency) => {
                                ~~~~~~~~~

src/pages/DashboardPage.tsx:412:18 - error TS7006: Parameter 'total' implicitly has an 'any' type.

412                 (total, truck) => total + truck.palletCount,
                     ~~~~~

src/pages/DashboardPage.tsx:412:25 - error TS7006: Parameter 'truck' implicitly has an 'any' type.

412                 (total, truck) => total + truck.palletCount,
                            ~~~~~

src/pages/DashboardPage.tsx:489:24 - error TS7006: Parameter 'alert' implicitly has an 'any' type.

489           {alerts.map((alert) => {
                           ~~~~~

src/pages/DashboardPage.tsx:585:28 - error TS7006: Parameter 'activity' implicitly has an 'any' type.

585           {activities.map((activity) => (
                               ~~~~~~~~


Found 9 errors.

npm error Lifecycle script `build` failed with error:
npm error code 2
npm error path D:\cold-chain-platform\apps\web
npm error workspace web@0.0.0
npm error location D:\cold-chain-platform\apps\web
npm error command failed
npm error command C:\Windows\system32\cmd.exe /d /s /c tsc -b && vite build

ato error dhore kan?

import type { LucideIcon } from "lucide-react";

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  
  CheckCircle2,
  ChevronRight,
  
  ClipboardList,
  LoaderCircle,
  MapPin,
  Package,
  RefreshCw,
  Route,
  ShieldCheck,
  Snowflake,
  Thermometer,
  Truck,
  User,
  Workflow,
  Zap,
} from "lucide-react";

import { Link } from "react-router";

import { useGetDashboardSummaryQuery } from "../redux/api/dashboardApi";

// =========================================
// TYPES
// =========================================

interface Metric {
  label: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  iconClass: string;
  iconBg: string;
}

interface QuickAction {
  title: string;
  description: string;
  path: string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

// =========================================
// HELPERS
// =========================================

function formatNumber(value: number | undefined): string {
  return typeof value === "number"
    ? value.toLocaleString()
    : "—";
}

function formatDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatAction(action: string): string {
  return action
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getStatusColor(status: string): string {
  switch (status) {
    case "DELIVERED":
    case "RESOLVED":
    case "EXECUTED":
    case "AVAILABLE":
      return "bg-emerald-50 text-emerald-700";

    case "DISRUPTED":
    case "CANCELLED":
    case "CRITICAL":
    case "DISABLED":
      return "bg-red-50 text-red-700";

    case "IN_TRANSIT":
    case "BOOKED":
    case "ACKNOWLEDGED":
    case "APPROVED":
      return "bg-blue-50 text-blue-700";

    case "ACTION_REQUIRED":
    case "OPEN":
    case "PROPOSED":
    case "MAINTENANCE":
      return "bg-amber-50 text-amber-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

// =========================================
// STATIC CONFIGURATION
// =========================================

const quickActions: QuickAction[] = [
  {
    title: "Shipment Management",
    description: "Create and manage cargo bookings.",
    path: "/shipments",
    icon: Package,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Truck Management",
    description: "Monitor fleet and pallet capacity.",
    path: "/trucks",
    icon: Truck,
    color: "text-cyan-700",
    bg: "bg-cyan-50",
  },
  {
    title: "Emergency Center",
    description: "Review disruptions and triage.",
    path: "/emergencies",
    icon: AlertTriangle,
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    title: "Rescue Planner",
    description: "Review and manage rescue plans.",
    path: "/rescue",
    icon: Workflow,
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  {
    title: "Temperature Monitoring",
    description: "Monitor temperature readings and alerts.",
    path: "/temperature",
    icon: Thermometer,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Audit Logs",
    description: "Review system activity and history.",
    path: "/audit-logs",
    icon: ClipboardList,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
];

const workflowSteps = [
  {
    number: "01",
    title: "Booking",
    description: "Shipment request",
    icon: Package,
  },
  {
    number: "02",
    title: "Allocation",
    description: "Compatible truck slots",
    icon: Boxes,
  },
  {
    number: "03",
    title: "Monitoring",
    description: "Temperature & route",
    icon: Thermometer,
  },
  {
    number: "04",
    title: "Rescue",
    description: "Emergency reallocation",
    icon: Route,
  },
];

// =========================================
// METRIC CARD
// =========================================

function MetricCard({
  metric,
}: {
  metric: Metric;
}) {
  const Icon = metric.icon;

  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.025)] transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/50">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[12px] font-semibold text-slate-500">
            {metric.label}
          </p>

          <h3 className="mt-4 text-[32px] font-bold tracking-tight text-slate-900">
            {metric.value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${metric.iconBg} ${metric.iconClass}`}
        >
          <Icon size={21} strokeWidth={1.9} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

        <span className="text-[10px] font-medium text-slate-400">
          {metric.caption}
        </span>
      </div>
    </div>
  );
}

// =========================================
// SECTION HEADER
// =========================================

function SectionHeader({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-sm font-bold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
        <Icon size={18} />
      </div>
    </div>
  );
}

// =========================================
// STATUS BADGE
// =========================================

function StatusBadge({
  status,
}: {
  status: string;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusColor(
        status
      )}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

// =========================================
// RECENT SHIPMENTS
// =========================================

function RecentShipments({
  shipments,
}: {
  shipments: NonNullable<
    ReturnType<typeof useGetDashboardSummaryQuery>["data"]
  >["recent"]["shipments"];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeader
          title="Recent Shipments"
          description="Latest shipment records"
          icon={Package}
        />

        <Link
          to="/shipments"
          className="mb-5 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {shipments.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent shipments found.
        </div>
      ) : (
        <div className="space-y-4">
          {shipments.map((shipment) => (
            <div
              key={shipment._id}
              className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <Package size={17} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {shipment.shipmentNumber}
                  </p>

                  <p className="mt-1 truncate text-[10px] text-slate-500">
                    {shipment.customerName} · {shipment.cargoType}
                  </p>

                  <p className="mt-1 text-[10px] text-slate-400">
                    {shipment.allocatedPallets}/
                    {shipment.palletCount} pallets allocated
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                <StatusBadge status={shipment.status} />

                <span className="text-[10px] text-slate-400">
                  {formatDate(shipment.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// =========================================
// RECENT EMERGENCIES
// =========================================

function RecentEmergencies({
  emergencies,
}: {
  emergencies: NonNullable<
    ReturnType<typeof useGetDashboardSummaryQuery>["data"]
  >["recent"]["emergencies"];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeader
          title="Recent Emergencies"
          description="Latest reported incidents"
          icon={AlertTriangle}
        />

        <Link
          to="/emergencies"
          className="mb-5 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {emergencies.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent emergencies found.
        </div>
      ) : (
        <div className="space-y-4">
          {emergencies.map((emergency) => {
            const shipmentNumber =
              typeof emergency.shipmentId === "string"
                ? emergency.shipmentId
                : emergency.shipmentId.shipmentNumber;

            const totalPallets =
              emergency.affectedTrucks.reduce(
                (total, truck) => total + truck.palletCount,
                0
              );

            return (
              <div
                key={emergency._id}
                className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900">
                    {formatAction(emergency.reason)}
                  </p>

                  <StatusBadge status={emergency.severity} />
                </div>

                <p className="mt-1 text-[10px] text-slate-500">
                  Shipment: {shipmentNumber}
                </p>

                <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">
                  {emergency.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge status={emergency.status} />

                  <span className="text-[10px] text-slate-400">
                    {emergency.affectedTrucks.length} trucks ·{" "}
                    {totalPallets} pallets
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// =========================================
// RECENT TEMPERATURE ALERTS
// =========================================

function RecentTemperatureAlerts({
  alerts,
}: {
  alerts: NonNullable<
    ReturnType<typeof useGetDashboardSummaryQuery>["data"]
  >["recent"]["temperatureAlerts"];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeader
          title="Temperature Alerts"
          description="Latest temperature deviations"
          icon={Thermometer}
        />

        <Link
          to="/temperature"
          className="mb-5 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {alerts.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No temperature alerts found.
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => {
            const shipmentNumber =
              typeof alert.shipmentId === "string"
                ? alert.shipmentId
                : alert.shipmentId.shipmentNumber;

            const truckNumber =
              typeof alert.truckId === "string"
                ? alert.truckId
                : alert.truckId.truckNumber;

            return (
              <div
                key={alert._id}
                className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900">
                    {shipmentNumber}
                  </p>

                  <StatusBadge status={alert.status} />
                </div>

                <p className="mt-1 text-[10px] text-slate-500">
                  Truck: {truckNumber}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-sm font-bold ${
                      alert.condition === "ABOVE_RANGE"
                        ? "text-red-600"
                        : "text-blue-600"
                    }`}
                  >
                    {alert.temperatureCelsius}°C
                  </span>

                  <span className="text-[10px] text-slate-500">
                    Allowed: {alert.minAllowedCelsius}°C to{" "}
                    {alert.maxAllowedCelsius}°C
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-[10px] leading-5 text-slate-500">
                  {alert.message}
                </p>

                <p className="mt-2 text-[10px] text-slate-400">
                  {formatDate(alert.triggeredAt)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// =========================================
// RECENT AUDIT ACTIVITIES
// =========================================

function RecentActivities({
  activities,
}: {
  activities: NonNullable<
    ReturnType<typeof useGetDashboardSummaryQuery>["data"]
  >["recent"]["activities"];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <SectionHeader
          title="Recent Activities"
          description="Latest recorded system events"
          icon={Activity}
        />

        <Link
          to="/audit-logs"
          className="mb-5 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {activities.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent activities found.
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => (
            <div
              key={activity._id}
              className="flex items-start gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
            >
              <div className="mt-0.5 rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <Activity size={15} />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900">
                    {formatAction(activity.action)}
                  </p>

                  <span className="text-[10px] text-slate-400">
                    {formatDate(activity.createdAt)}
                  </span>
                </div>

                <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                  {activity.description}
                </p>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                  <span className="font-semibold text-slate-500">
                    {activity.actor}
                  </span>

                  <span>·</span>

                  <span>{activity.resourceType}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// =========================================
// MAIN DASHBOARD PAGE
// =========================================

export default function DashboardPage() {
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetDashboardSummaryQuery(undefined, {
    pollingInterval: 60000,
    refetchOnReconnect: true,
  });

  const summary = data?.summary;
  const recent = data?.recent;

  // =========================================
  // LIVE METRICS
  // =========================================

  const metrics: Metric[] = [
    {
      label: "Total Shipments",
      value: formatNumber(summary?.shipments.total),
      caption: summary
        ? `${summary.shipments.pending} pending · ${summary.shipments.disrupted} disrupted`
        : "Waiting for live data",
      icon: Package,
      iconClass: "text-blue-600",
      iconBg: "bg-blue-50",
    },
    {
      label: "Available Trucks",
      value: formatNumber(summary?.trucks.available),
      caption: summary
        ? `${summary.trucks.total} total trucks · ${summary.trucks.inTransit} in transit`
        : "Waiting for live data",
      icon: Truck,
      iconClass: "text-cyan-700",
      iconBg: "bg-cyan-50",
    },
    {
      label: "Active Emergencies",
      value: formatNumber(summary?.emergencies.active),
      caption: summary
        ? `${summary.emergencies.critical} critical · ${summary.emergencies.actionRequired} action required`
        : "Waiting for live data",
      icon: AlertTriangle,
      iconClass: "text-amber-600",
      iconBg: "bg-amber-50",
    },
    {
      label: "Rescue Operations",
      value: formatNumber(summary?.rescuePlans.active),
      caption: summary
        ? `${summary.rescuePlans.executed} executed · ${summary.rescuePlans.total} total plans`
        : "Waiting for live data",
      icon: Route,
      iconClass: "text-violet-600",
      iconBg: "bg-violet-50",
    },
  ];

  const quickCounts = [
    {
      label: "In Transit Shipments",
      value: summary?.shipments.inTransit,
      icon: Truck,
      color: "text-cyan-700",
      bg: "bg-cyan-50",
    },
    {
      label: "Delivered Shipments",
      value: summary?.shipments.delivered,
      icon: CheckCircle2,
      color: "text-emerald-700",
      bg: "bg-emerald-50",
    },
    {
      label: "Open Temperature Alerts",
      value: summary?.temperatureAlerts.open,
      icon: Thermometer,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Action Required",
      value: summary?.emergencies.actionRequired,
      icon: AlertCircle,
      color: "text-amber-700",
      bg: "bg-amber-50",
    },
  ];

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="mx-auto max-w-[1450px] space-y-8">
      {/* =====================================
          PAGE INTRODUCTION
      ===================================== */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-700">
              Operations control center
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
            Operations Overview
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Your centralized workspace for cold-chain cargo,
            fleet capacity and emergency response.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
              isError
                ? "border-red-200 bg-red-50"
                : isLoading
                  ? "border-amber-200 bg-amber-50"
                  : "border-emerald-200 bg-emerald-50"
            }`}
          >
            {isLoading ? (
              <LoaderCircle
                size={14}
                className="animate-spin text-amber-600"
              />
            ) : isError ? (
              <AlertCircle
                size={14}
                className="text-red-600"
              />
            ) : (
              <CheckCircle2
                size={14}
                className="text-emerald-600"
              />
            )}

            <span
              className={`text-[11px] font-semibold ${
                isError
                  ? "text-red-700"
                  : isLoading
                    ? "text-amber-700"
                    : "text-emerald-700"
              }`}
            >
              {isError
                ? "Backend unavailable"
                : isLoading
                  ? "Loading live data"
                  : "Live data connected"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </section>

      {/* =====================================
          ERROR MESSAGE
      ===================================== */}

      {isError && (
        <section className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle
            size={19}
            className="mt-0.5 shrink-0 text-red-600"
          />

          <div>
            <p className="text-sm font-semibold text-red-800">
              Unable to load dashboard data
            </p>

            <p className="mt-1 text-xs leading-5 text-red-700">
              Check whether the Dashboard API route is registered
              and the backend is running.
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-2 text-xs font-bold text-red-800 underline"
            >
              Retry request
            </button>
          </div>
        </section>
      )}

      {/* =====================================
          HERO
      ===================================== */}

      <section className="relative isolate overflow-hidden rounded-[26px] bg-[#101e32] shadow-xl shadow-slate-900/10">
        <div className="pointer-events-none absolute -right-20 -top-36 h-[400px] w-[400px] rounded-full border border-cyan-300/10" />

        <div className="pointer-events-none absolute -right-5 -top-20 h-[310px] w-[310px] rounded-full border border-cyan-300/[0.08]" />

        <div className="pointer-events-none absolute -bottom-48 left-[38%] h-[400px] w-[400px] rounded-full bg-cyan-500/[0.07] blur-3xl" />

        <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:p-10">
          {/* Hero copy */}

          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.08] px-3 py-1.5">
              <Snowflake size={14} className="text-cyan-300" />

              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-200">
                Intelligent cold-chain operations
              </span>
            </div>

            <h2 className="mt-6 text-balance text-[30px] font-bold leading-[1.2] tracking-tight text-white sm:text-[38px]">
              Keep cargo moving.
              <span className="block text-cyan-300">
                Keep every pallet protected.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300">
              Manage temperature-controlled shipments,
              optimize pallet-level truck capacity and
              coordinate emergency rescue workflows from
              one operational console.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/shipments"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 hover:bg-cyan-300"
              >
                Manage shipments
                <ArrowRight size={16} />
              </Link>

              <Link
                to="/emergencies"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Emergency center
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          {/* Hero visual */}

          <div className="relative mx-auto w-full max-w-[430px]">
            <div className="absolute inset-5 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative rounded-[24px] border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Platform workflow
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Cargo movement
                  </p>
                </div>

                <div className="rounded-xl border border-cyan-300/20 bg-cyan-300/10 p-2.5 text-cyan-300">
                  <Activity size={19} />
                </div>
              </div>

              <div className="mt-7 grid grid-cols-[1fr_44px_1fr] items-center gap-2">
                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                  <MapPin size={19} className="text-cyan-300" />

                  <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Origin
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Hub A
                  </p>
                </div>

                <div className="flex justify-center text-cyan-300">
                  <ArrowRight size={22} />
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                  <MapPin size={19} className="text-emerald-300" />

                  <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Destination
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Hub B
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck size={17} className="text-cyan-300" />

                    <span className="text-xs font-semibold text-slate-200">
                      Fleet availability
                    </span>
                  </div>

                  <span className="text-sm font-bold text-cyan-300">
                    {formatNumber(summary?.trucks.available)}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div
                      key={index}
                      className={`h-2.5 flex-1 rounded-full ${
                        summary &&
                        index <
                          Math.min(
                            8,
                            summary.trucks.available
                          )
                          ? "bg-cyan-400"
                          : "bg-slate-700"
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-2 text-[10px] text-slate-400">
                  Available trucks · {formatNumber(summary?.trucks.total)} total fleet
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300/10 bg-emerald-300/[0.06] px-3 py-2.5">
                <ShieldCheck
                  size={16}
                  className="shrink-0 text-emerald-300"
                />

                <p className="text-[10px] font-medium text-emerald-100">
                  Capacity-safe allocation and controlled rescue workflow
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================
          OPERATIONAL METRICS
      ===================================== */}

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Operational metrics
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Global statistics across your cold-chain operations.
            </p>
          </div>

          {data?.generatedAt && (
            <span className="hidden text-[10px] text-slate-400 sm:block">
              Updated: {formatDate(data.generatedAt)}
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <MetricCard
              key={metric.label}
              metric={metric}
            />
          ))}
        </div>
      </section>

      {/* =====================================
          QUICK GLOBAL COUNTS
      ===================================== */}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {quickCounts.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="text-[11px] font-semibold text-slate-500">
                  {item.label}
                </p>

                <p className="mt-2 text-xl font-bold text-slate-900">
                  {formatNumber(item.value)}
                </p>
              </div>

              <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </section>

      {/* =====================================
          SHIPMENT STATUS BREAKDOWN
      ===================================== */}

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Shipment Overview"
            description="Global shipment status breakdown"
            icon={Package}
          />

          <div className="space-y-4">
            {[
              {
                label: "Pending",
                value: summary?.shipments.pending,
                color: "bg-amber-500",
              },
              {
                label: "Booked",
                value: summary?.shipments.booked,
                color: "bg-blue-500",
              },
              {
                label: "In Transit",
                value: summary?.shipments.inTransit,
                color: "bg-cyan-500",
              },
              {
                label: "Disrupted",
                value: summary?.shipments.disrupted,
                color: "bg-red-500",
              },
              {
                label: "Delivered",
                value: summary?.shipments.delivered,
                color: "bg-emerald-500",
              },
              {
                label: "Cancelled",
                value: summary?.shipments.cancelled,
                color: "bg-slate-400",
              },
            ].map((item) => {
              const total = summary?.shipments.total ?? 0;

              const percentage =
                total > 0 && typeof item.value === "number"
                  ? (item.value / total) * 100
                  : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600">
                      {item.label}
                    </span>

                    <span className="text-xs font-bold tabular-nums text-slate-900">
                      {formatNumber(item.value)}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Emergency overview */}

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Emergency Overview"
            description="Global emergency status breakdown"
            icon={AlertTriangle}
          />

          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: "Total Emergencies",
                value: summary?.emergencies.total,
                color: "bg-slate-100 text-slate-700",
              },
              {
                label: "Active",
                value: summary?.emergencies.active,
                color: "bg-blue-50 text-blue-700",
              },
              {
                label: "Critical",
                value: summary?.emergencies.critical,
                color: "bg-red-50 text-red-700",
              },
              {
                label: "Action Required",
                value: summary?.emergencies.actionRequired,
                color: "bg-amber-50 text-amber-700",
              },
              {
                label: "Reported",
                value: summary?.emergencies.reported,
                color: "bg-cyan-50 text-cyan-700",
              },
              {
                label: "Investigating",
                value: summary?.emergencies.investigating,
                color: "bg-violet-50 text-violet-700",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 p-4"
              >
                <p className="text-[10px] font-semibold text-slate-500">
                  {item.label}
                </p>

                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {formatNumber(item.value)}
                </p>

                <span
                  className={`mt-2 inline-flex rounded-full px-2 py-1 text-[9px] font-semibold ${item.color}`}
                >
                  Global count
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================
          RECENT OPERATIONAL RECORDS
      ===================================== */}

      <section className="grid gap-5 xl:grid-cols-2">
        <RecentShipments
          shipments={recent?.shipments ?? []}
        />

        <RecentEmergencies
          emergencies={recent?.emergencies ?? []}
        />

        <RecentTemperatureAlerts
          alerts={recent?.temperatureAlerts ?? []}
        />

        <RecentActivities
          activities={recent?.activities ?? []}
        />
      </section>

      {/* =====================================
          WORKFLOW & TEMPERATURE PROFILES
      ===================================== */}

      <section className="grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
        {/* Workflow */}

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Core operational workflow
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                From booking to emergency recovery.
              </p>
            </div>

            <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
              <Workflow size={18} />
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-5 md:grid-cols-4">
            {workflowSteps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                    <Icon size={21} />
                  </div>

                  <p className="mt-4 text-[10px] font-bold tracking-[0.12em] text-cyan-700">
                    STEP {step.number}
                  </p>

                  <h3 className="mt-1 text-sm font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-1 text-[11px] leading-5 text-slate-500">
                    {step.description}
                  </p>

                  {index !== workflowSteps.length - 1 && (
                    <ArrowRight
                      size={15}
                      className="absolute right-1 top-4 hidden text-slate-300 md:block"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Temperature profiles */}

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Temperature profiles
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Supported cold-chain examples.
              </p>
            </div>

            <div className="rounded-xl bg-cyan-50 p-2 text-cyan-700">
              <Thermometer size={18} />
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-cyan-100 bg-cyan-50/70 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Snowflake size={17} className="text-cyan-700" />

                  <span className="text-xs font-bold text-slate-800">
                    Frozen cargo
                  </span>
                </div>

                <span className="text-sm font-bold text-cyan-800">
                  -20°C
                </span>
              </div>

              <p className="mt-2 text-[10px] text-slate-500">
                Example frozen transport temperature.
              </p>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Thermometer size={17} className="text-emerald-700" />

                  <span className="text-xs font-bold text-slate-800">
                    Chilled cargo
                  </span>
                </div>

                <span className="text-sm font-bold text-emerald-800">
                  2–8°C
                </span>
              </div>

              <p className="mt-2 text-[10px] text-slate-500">
                Example chilled transport temperature range.
              </p>
            </div>

            <Link
              to="/temperature"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-600 transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
            >
              Open Temperature Monitoring
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================
          QUICK ACCESS
      ===================================== */}

      <section>
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Quick access
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Jump directly into an operational workspace.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.path}
                to={action.path}
                className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-cyan-200 hover:shadow-lg hover:shadow-slate-200/50"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${action.bg} ${action.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-600"
                  />
                </div>

                <h3 className="mt-5 text-sm font-bold text-slate-900">
                  {action.title}
                </h3>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* =====================================
          FOOTER
      ===================================== */}

      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-600">
            <Zap size={19} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Live dashboard integration
            </h3>

            <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
              Global operational statistics and recent system
              activities are retrieved from the Dashboard Summary API.
              Data refreshes automatically every 60 seconds.
            </p>
          </div>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-emerald-50 px-3 py-2 text-[10px] font-semibold text-emerald-700 sm:self-center">
          <CheckCircle2 size={14} />
          Live data integration
        </div>
      </section>
    </div>
  );
}
sob thik kore sompurno codes daow

<!-- Original message ID: a306ae7f-a62d-4517-b2f3-5b17cdb2b2fe -->

### 103. ChatGPT response — 2026-12-21 19:12:11 BDT

তোমার সর্বশেষ Build output অনুযায়ী এখন মূল সমস্যা `DashboardPage.tsx`-এর TypeScript typing-এ।

আগের code-এ `ReturnType<typeof useGetDashboardSummaryQuery>` দিয়ে recent data-এর type বের করার চেষ্টা করেছি। তোমার TypeScript configuration-এ সেটি ঠিকভাবে infer হচ্ছে না। ফলে `.map()` এবং `.reduce()`-এর callback parameters implicit `any` হয়ে যাচ্ছে।

এবার সরাসরি `dashboard.types.ts` থেকে প্রতিটি recent data-এর interface import করব। পাশাপাশি unused imports সরিয়ে দেব।

`CreateEmergencyModal.tsx`-এর আগের চারটি error সর্বশেষ Build output-এ আর নেই।

## Complete fixed `DashboardPage.tsx`

Path: `apps/web/src/pages/DashboardPage.tsx`

আগের সম্পূর্ণ code replace করো।

<CodeBlock language="tsx" editable>
import type { LucideIcon } from "lucide-react";

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  LoaderCircle,
  MapPin,
  Package,
  RefreshCw,
  Route,
  ShieldCheck,
  Snowflake,
  Thermometer,
  Truck,
  Workflow,
  Zap,
} from "lucide-react";

import { Link } from "react-router";

import { useGetDashboardSummaryQuery } from "../redux/api/dashboardApi";

import type {
  DashboardRecentShipment,
  DashboardRecentEmergency,
  DashboardRecentTemperatureAlert,
  DashboardRecentActivity,
} from "../redux/types/dashboard.types";

// =========================================
// TYPES
// =========================================

interface Metric {
  label: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  iconClass: string;
  iconBg: string;
}

interface QuickAction {
  title: string;
  description: string;
  path: string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

// =========================================
// HELPERS
// =========================================

function formatNumber(
  value: number | undefined
): string {
  return typeof value === "number"
    ? value.toLocaleString()
    : "—";
}

function formatDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatAction(action: string): string {
  return action
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getStatusColor(status: string): string {
  switch (status) {
    case "DELIVERED":
    case "RESOLVED":
    case "EXECUTED":
    case "AVAILABLE":
      return "bg-emerald-50 text-emerald-700";

    case "DISRUPTED":
    case "CANCELLED":
    case "CRITICAL":
    case "DISABLED":
      return "bg-red-50 text-red-700";

    case "IN_TRANSIT":
    case "BOOKED":
    case "ACKNOWLEDGED":
    case "APPROVED":
      return "bg-blue-50 text-blue-700";

    case "ACTION_REQUIRED":
    case "OPEN":
    case "PROPOSED":
    case "MAINTENANCE":
      return "bg-amber-50 text-amber-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

// =========================================
// STATIC CONFIGURATION
// =========================================

const quickActions: QuickAction[] = [
  {
    title: "Shipment Management",
    description: "Create and manage cargo bookings.",
    path: "/shipments",
    icon: Package,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Truck Management",
    description: "Monitor fleet and pallet capacity.",
    path: "/trucks",
    icon: Truck,
    color: "text-cyan-700",
    bg: "bg-cyan-50",
  },
  {
    title: "Emergency Center",
    description: "Review disruptions and triage.",
    path: "/emergencies",
    icon: AlertTriangle,
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    title: "Rescue Planner",
    description: "Review and manage rescue plans.",
    path: "/rescue",
    icon: Workflow,
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  {
    title: "Temperature Monitoring",
    description: "Monitor temperature readings and alerts.",
    path: "/temperature",
    icon: Thermometer,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Audit Logs",
    description: "Review system activity and history.",
    path: "/audit-logs",
    icon: ClipboardList,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
];

const workflowSteps = [
  {
    number: "01",
    title: "Booking",
    description: "Shipment request",
    icon: Package,
  },
  {
    number: "02",
    title: "Allocation",
    description: "Compatible truck slots",
    icon: Boxes,
  },
  {
    number: "03",
    title: "Monitoring",
    description: "Temperature & route",
    icon: Thermometer,
  },
  {
    number: "04",
    title: "Rescue",
    description: "Emergency reallocation",
    icon: Route,
  },
];

// =========================================
// METRIC CARD
// =========================================

function MetricCard({
  metric,
}: {
  metric: Metric;
}) {
  const Icon = metric.icon;

  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.025)] transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/50">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[12px] font-semibold text-slate-500">
            {metric.label}
          </p>

          <h3 className="mt-4 text-[32px] font-bold tracking-tight text-slate-900">
            {metric.value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${metric.iconBg} ${metric.iconClass}`}
        >
          <Icon size={21} strokeWidth={1.9} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

        <span className="text-[10px] font-medium text-slate-400">
          {metric.caption}
        </span>
      </div>
    </div>
  );
}

// =========================================
// SECTION HEADER
// =========================================

function SectionHeader({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-sm font-bold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
        <Icon size={18} />
      </div>
    </div>
  );
}

// =========================================
// STATUS BADGE
// =========================================

function StatusBadge({
  status,
}: {
  status: string;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusColor(
        status
      )}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

// =========================================
// RECENT SHIPMENTS
// =========================================

function RecentShipments({
  shipments,
}: {
  shipments: DashboardRecentShipment[];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <SectionHeader
          title="Recent Shipments"
          description="Latest shipment records"
          icon={Package}
        />

        <Link
          to="/shipments"
          className="mb-5 inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {shipments.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent shipments found.
        </div>
      ) : (
        <div className="space-y-4">
          {shipments.map(
            (shipment: DashboardRecentShipment) => (
              <div
                key={shipment._id}
                className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                    <Package size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {shipment.shipmentNumber}
                    </p>

                    <p className="mt-1 truncate text-[10px] text-slate-500">
                      {shipment.customerName} · {shipment.cargoType}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-400">
                      {shipment.allocatedPallets}/
                      {shipment.palletCount} pallets allocated
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <StatusBadge status={shipment.status} />

                  <span className="text-[10px] text-slate-400">
                    {formatDate(shipment.createdAt)}
                  </span>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
}

// =========================================
// RECENT EMERGENCIES
// =========================================

function RecentEmergencies({
  emergencies,
}: {
  emergencies: DashboardRecentEmergency[];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <SectionHeader
          title="Recent Emergencies"
          description="Latest reported incidents"
          icon={AlertTriangle}
        />

        <Link
          to="/emergencies"
          className="mb-5 inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {emergencies.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent emergencies found.
        </div>
      ) : (
        <div className="space-y-4">
          {emergencies.map(
            (emergency: DashboardRecentEmergency) => {
              const shipmentNumber =
                typeof emergency.shipmentId === "string"
                  ? emergency.shipmentId
                  : emergency.shipmentId.shipmentNumber;

              const totalPallets =
                emergency.affectedTrucks.reduce(
                  (
                    total: number,
                    truck: DashboardRecentEmergency["affectedTrucks"][number]
                  ) => total + truck.palletCount,
                  0
                );

              return (
                <div
                  key={emergency._id}
                  className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">
                      {formatAction(emergency.reason)}
                    </p>

                    <StatusBadge status={emergency.severity} />
                  </div>

                  <p className="mt-1 text-[10px] text-slate-500">
                    Shipment: {shipmentNumber}
                  </p>

                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">
                    {emergency.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={emergency.status} />

                    <span className="text-[10px] text-slate-400">
                      {emergency.affectedTrucks.length} trucks ·{" "}
                      {totalPallets} pallets
                    </span>
                  </div>
                </div>
              );
            }
          )}
        </div>
      )}
    </section>
  );
}

// =========================================
// RECENT TEMPERATURE ALERTS
// =========================================

function RecentTemperatureAlerts({
  alerts,
}: {
  alerts: DashboardRecentTemperatureAlert[];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <SectionHeader
          title="Temperature Alerts"
          description="Latest temperature deviations"
          icon={Thermometer}
        />

        <Link
          to="/temperature"
          className="mb-5 inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {alerts.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No temperature alerts found.
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map(
            (alert: DashboardRecentTemperatureAlert) => {
              const shipmentNumber =
                typeof alert.shipmentId === "string"
                  ? alert.shipmentId
                  : alert.shipmentId.shipmentNumber;

              const truckNumber =
                typeof alert.truckId === "string"
                  ? alert.truckId
                  : alert.truckId.truckNumber;

              return (
                <div
                  key={alert._id}
                  className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">
                      {shipmentNumber}
                    </p>

                    <StatusBadge status={alert.status} />
                  </div>

                  <p className="mt-1 text-[10px] text-slate-500">
                    Truck: {truckNumber}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-bold ${
                        alert.condition === "ABOVE_RANGE"
                          ? "text-red-600"
                          : "text-blue-600"
                      }`}
                    >
                      {alert.temperatureCelsius}°C
                    </span>

                    <span className="text-[10px] text-slate-500">
                      Allowed: {alert.minAllowedCelsius}°C to{" "}
                      {alert.maxAllowedCelsius}°C
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-[10px] leading-5 text-slate-500">
                    {alert.message}
                  </p>

                  <p className="mt-2 text-[10px] text-slate-400">
                    {formatDate(alert.triggeredAt)}
                  </p>
                </div>
              );
            }
          )}
        </div>
      )}
    </section>
  );
}

// =========================================
// RECENT AUDIT ACTIVITIES
// =========================================

function RecentActivities({
  activities,
}: {
  activities: DashboardRecentActivity[];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <SectionHeader
          title="Recent Activities"
          description="Latest recorded system events"
          icon={Activity}
        />

        <Link
          to="/audit-logs"
          className="mb-5 inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {activities.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent activities found.
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map(
            (activity: DashboardRecentActivity) => (
              <div
                key={activity._id}
                className="flex items-start gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
              >
                <div className="mt-0.5 rounded-lg bg-indigo-50 p-2 text-indigo-600">
                  <Activity size={15} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">
                      {formatAction(activity.action)}
                    </p>

                    <span className="text-[10px] text-slate-400">
                      {formatDate(activity.createdAt)}
                    </span>
                  </div>

                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                    {activity.description}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                    <span className="font-semibold text-slate-500">
                      {activity.actor}
                    </span>

                    <span>·</span>

                    <span>{activity.resourceType}</span>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
}

// =========================================
// MAIN DASHBOARD PAGE
// =========================================

export default function DashboardPage() {
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetDashboardSummaryQuery(undefined, {
    pollingInterval: 60000,
    refetchOnReconnect: true,
  });

  const summary = data?.summary;
  const recent = data?.recent;

  // =========================================
  // LIVE METRICS
  // =========================================

  const metrics: Metric[] = [
    {
      label: "Total Shipments",
      value: formatNumber(summary?.shipments.total),
      caption: summary
        ? `${summary.shipments.pending} pending · ${summary.shipments.disrupted} disrupted`
        : "Waiting for live data",
      icon: Package,
      iconClass: "text-blue-600",
      iconBg: "bg-blue-50",
    },
    {
      label: "Available Trucks",
      value: formatNumber(summary?.trucks.available),
      caption: summary
        ? `${summary.trucks.total} total trucks · ${summary.trucks.inTransit} in transit`
        : "Waiting for live data",
      icon: Truck,
      iconClass: "text-cyan-700",
      iconBg: "bg-cyan-50",
    },
    {
      label: "Active Emergencies",
      value: formatNumber(summary?.emergencies.active),
      caption: summary
        ? `${summary.emergencies.critical} critical · ${summary.emergencies.actionRequired} action required`
        : "Waiting for live data",
      icon: AlertTriangle,
      iconClass: "text-amber-600",
      iconBg: "bg-amber-50",
    },
    {
      label: "Rescue Operations",
      value: formatNumber(summary?.rescuePlans.active),
      caption: summary
        ? `${summary.rescuePlans.executed} executed · ${summary.rescuePlans.total} total plans`
        : "Waiting for live data",
      icon: Route,
      iconClass: "text-violet-600",
      iconBg: "bg-violet-50",
    },
  ];

  const quickCounts = [
    {
      label: "In Transit Shipments",
      value: summary?.shipments.inTransit,
      icon: Truck,
      color: "text-cyan-700",
      bg: "bg-cyan-50",
    },
    {
      label: "Delivered Shipments",
      value: summary?.shipments.delivered,
      icon: CheckCircle2,
      color: "text-emerald-700",
      bg: "bg-emerald-50",
    },
    {
      label: "Open Temperature Alerts",
      value: summary?.temperatureAlerts.open,
      icon: Thermometer,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Action Required",
      value: summary?.emergencies.actionRequired,
      icon: AlertCircle,
      color: "text-amber-700",
      bg: "bg-amber-50",
    },
  ];

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="mx-auto max-w-[1450px] space-y-8">
      {/* PAGE INTRODUCTION */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-700">
              Operations control center
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
            Operations Overview
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Your centralized workspace for cold-chain cargo,
            fleet capacity and emergency response.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
              isError
                ? "border-red-200 bg-red-50"
                : isLoading
                  ? "border-amber-200 bg-amber-50"
                  : "border-emerald-200 bg-emerald-50"
            }`}
          >
            {isLoading ? (
              <LoaderCircle
                size={14}
                className="animate-spin text-amber-600"
              />
            ) : isError ? (
              <AlertCircle
                size={14}
                className="text-red-600"
              />
            ) : (
              <CheckCircle2
                size={14}
                className="text-emerald-600"
              />
            )}

            <span
              className={`text-[11px] font-semibold ${
                isError
                  ? "text-red-700"
                  : isLoading
                    ? "text-amber-700"
                    : "text-emerald-700"
              }`}
            >
              {isError
                ? "Backend unavailable"
                : isLoading
                  ? "Loading live data"
                  : "Live data connected"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </section>

      {/* ERROR MESSAGE */}

      {isError && (
        <section className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle
            size={19}
            className="mt-0.5 shrink-0 text-red-600"
          />

          <div>
            <p className="text-sm font-semibold text-red-800">
              Unable to load dashboard data
            </p>

            <p className="mt-1 text-xs leading-5 text-red-700">
              Check whether the Dashboard API route is registered
              and the backend is running.
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-2 text-xs font-bold text-red-800 underline"
            >
              Retry request
            </button>
          </div>
        </section>
      )}

      {/* HERO */}

      <section className="relative isolate overflow-hidden rounded-[26px] bg-[#101e32] shadow-xl shadow-slate-900/10">
        <div className="pointer-events-none absolute -right-20 -top-36 h-[400px] w-[400px] rounded-full border border-cyan-300/10" />

        <div className="pointer-events-none absolute -right-5 -top-20 h-[310px] w-[310px] rounded-full border border-cyan-300/[0.08]" />

        <div className="pointer-events-none absolute -bottom-48 left-[38%] h-[400px] w-[400px] rounded-full bg-cyan-500/[0.07] blur-3xl" />

        <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:p-10">
          {/* Hero copy */}

          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.08] px-3 py-1.5">
              <Snowflake size={14} className="text-cyan-300" />

              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-200">
                Intelligent cold-chain operations
              </span>
            </div>

            <h2 className="mt-6 text-balance text-[30px] font-bold leading-[1.2] tracking-tight text-white sm:text-[38px]">
              Keep cargo moving.
              <span className="block text-cyan-300">
                Keep every pallet protected.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300">
              Manage temperature-controlled shipments,
              optimize pallet-level truck capacity and
              coordinate emergency rescue workflows from
              one operational console.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/shipments"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 hover:bg-cyan-300"
              >
                Manage shipments
                <ArrowRight size={16} />
              </Link>

              <Link
                to="/emergencies"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Emergency center
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          {/* Hero visual */}

          <div className="relative mx-auto w-full max-w-[430px]">
            <div className="absolute inset-5 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative rounded-[24px] border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Platform workflow
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Cargo movement
                  </p>
                </div>

                <div className="rounded-xl border border-cyan-300/20 bg-cyan-300/10 p-2.5 text-cyan-300">
                  <Activity size={19} />
                </div>
              </div>

              <div className="mt-7 grid grid-cols-[1fr_44px_1fr] items-center gap-2">
                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                  <MapPin size={19} className="text-cyan-300" />

                  <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Origin
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Hub A
                  </p>
                </div>

                <div className="flex justify-center text-cyan-300">
                  <ArrowRight size={22} />
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                  <MapPin size={19} className="text-emerald-300" />

                  <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Destination
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Hub B
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck size={17} className="text-cyan-300" />

                    <span className="text-xs font-semibold text-slate-200">
                      Fleet availability
                    </span>
                  </div>

                  <span className="text-sm font-bold text-cyan-300">
                    {formatNumber(summary?.trucks.available)}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div
                      key={index}
                      className={`h-2.5 flex-1 rounded-full ${
                        summary &&
                        index < Math.min(
                          8,
                          summary.trucks.available
                        )
                          ? "bg-cyan-400"
                          : "bg-slate-700"
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-2 text-[10px] text-slate-400">
                  Available trucks · {formatNumber(summary?.trucks.total)} total fleet
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300/10 bg-emerald-300/[0.06] px-3 py-2.5">
                <ShieldCheck
                  size={16}
                  className="shrink-0 text-emerald-300"
                />

                <p className="text-[10px] font-medium text-emerald-100">
                  Capacity-safe allocation and controlled rescue workflow
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OPERATIONAL METRICS */}

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Operational metrics
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Global statistics across your cold-chain operations.
            </p>
          </div>

          {data?.generatedAt && (
            <span className="hidden text-[10px] text-slate-400 sm:block">
              Updated: {formatDate(data.generatedAt)}
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <MetricCard
              key={metric.label}
              metric={metric}
            />
          ))}
        </div>
      </section>

      {/* QUICK GLOBAL COUNTS */}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {quickCounts.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="text-[11px] font-semibold text-slate-500">
                  {item.label}
                </p>

                <p className="mt-2 text-xl font-bold text-slate-900">
                  {formatNumber(item.value)}
                </p>
              </div>

              <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </section>

      {/* SHIPMENT STATUS BREAKDOWN */}

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Shipment Overview"
            description="Global shipment status breakdown"
            icon={Package}
          />

          <div className="space-y-4">
            {[
              {
                label: "Pending",
                value: summary?.shipments.pending,
                color: "bg-amber-500",
              },
              {
                label: "Booked",
                value: summary?.shipments.booked,
                color: "bg-blue-500",
              },
              {
                label: "In Transit",
                value: summary?.shipments.inTransit,
                color: "bg-cyan-500",
              },
              {
                label: "Disrupted",
                value: summary?.shipments.disrupted,
                color: "bg-red-500",
              },
              {
                label: "Delivered",
                value: summary?.shipments.delivered,
                color: "bg-emerald-500",
              },
              {
                label: "Cancelled",
                value: summary?.shipments.cancelled,
                color: "bg-slate-400",
              },
            ].map((item) => {
              const total = summary?.shipments.total ?? 0;

              const percentage =
                total > 0 && typeof item.value === "number"
                  ? (item.value / total) * 100
                  : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600">
                      {item.label}
                    </span>

                    <span className="text-xs font-bold tabular-nums text-slate-900">
                      {formatNumber(item.value)}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Emergency overview */}

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Emergency Overview"
            description="Global emergency status breakdown"
            icon={AlertTriangle}
          />

          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: "Total Emergencies",
                value: summary?.emergencies.total,
                color: "bg-slate-100 text-slate-700",
              },
              {
                label: "Active",
                value: summary?.emergencies.active,
                color: "bg-blue-50 text-blue-700",
              },
              {
                label: "Critical",
                value: summary?.emergencies.critical,
                color: "bg-red-50 text-red-700",
              },
              {
                label: "Action Required",
                value: summary?.emergencies.actionRequired,
                color: "bg-amber-50 text-amber-700",
              },
              {
                label: "Reported",
                value: summary?.emergencies.reported,
                color: "bg-cyan-50 text-cyan-700",
              },
              {
                label: "Investigating",
                value: summary?.emergencies.investigating,
                color: "bg-violet-50 text-violet-700",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 p-4"
              >
                <p className="text-[10px] font-semibold text-slate-500">
                  {item.label}
                </p>

                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {formatNumber(item.value)}
                </p>

                <span
                  className={`mt-2 inline-flex rounded-full px-2 py-1 text-[9px] font-semibold ${item.color}`}
                >
                  Global count
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RECENT OPERATIONAL RECORDS */}

      <section className="grid gap-5 xl:grid-cols-2">
        <RecentShipments
          shipments={recent?.shipments ?? []}
        />

        <RecentEmergencies
          emergencies={recent?.emergencies ?? []}
        />

        <RecentTemperatureAlerts
          alerts={recent?.temperatureAlerts ?? []}
        />

        <RecentActivities
          activities={recent?.activities ?? []}
        />
      </section>

      {/* WORKFLOW & TEMPERATURE PROFILES */}

      <section className="grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
        {/* Workflow */}

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Core operational workflow
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                From booking to emergency recovery.
              </p>
            </div>

            <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
              <Workflow size={18} />
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-5 md:grid-cols-4">
            {workflowSteps.map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={step.number} className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
                    <Icon size={21} />
                  </div>

                  <p className="mt-4 text-[10px] font-bold tracking-[0.12em] text-cyan-700">
                    STEP {step.number}
                  </p>

                  <h3 className="mt-1 text-sm font-bold text-slate-900">
                    {step.title}
                  </h3>

                  <p className="mt-1 text-[11px] leading-5 text-slate-500">
                    {step.description}
                  </p>

                  {index !== workflowSteps.length - 1 && (
                    <ArrowRight
                      size={15}
                      className="absolute right-1 top-4 hidden text-slate-300 md:block"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Temperature profiles */}

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Temperature profiles
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Supported cold-chain examples.
              </p>
            </div>

            <div className="rounded-xl bg-cyan-50 p-2 text-cyan-700">
              <Thermometer size={18} />
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="rounded-xl border border-cyan-100 bg-cyan-50/70 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Snowflake size={17} className="text-cyan-700" />

                  <span className="text-xs font-bold text-slate-800">
                    Frozen cargo
                  </span>
                </div>

                <span className="text-sm font-bold text-cyan-800">
                  -20°C
                </span>
              </div>

              <p className="mt-2 text-[10px] text-slate-500">
                Example frozen transport temperature.
              </p>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Thermometer size={17} className="text-emerald-700" />

                  <span className="text-xs font-bold text-slate-800">
                    Chilled cargo
                  </span>
                </div>

                <span className="text-sm font-bold text-emerald-800">
                  2–8°C
                </span>
              </div>

              <p className="mt-2 text-[10px] text-slate-500">
                Example chilled transport temperature range.
              </p>
            </div>

            <Link
              to="/temperature"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-600 transition hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
            >
              Open Temperature Monitoring
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* QUICK ACCESS */}

      <section>
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Quick access
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Jump directly into an operational workspace.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.path}
                to={action.path}
                className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-cyan-200 hover:shadow-lg hover:shadow-slate-200/50"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${action.bg} ${action.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={18}
                    className="text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cyan-600"
                  />
                </div>

                <h3 className="mt-5 text-sm font-bold text-slate-900">
                  {action.title}
                </h3>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {action.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FOOTER */}

      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-cyan-50 p-2.5 text-cyan-600">
            <Zap size={19} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Live dashboard integration
            </h3>

            <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
              Global operational statistics and recent system
              activities are retrieved from the Dashboard Summary API.
              Data refreshes automatically every 60 seconds.
            </p>
          </div>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-emerald-50 px-3 py-2 text-[10px] font-semibold text-emerald-700 sm:self-center">
          <CheckCircle2 size={14} />
          Live data integration
        </div>
      </section>
    </div>
  );
}
</CodeBlock>

## এখন Build চালাও

```bash
npm run build
```

**যে ৩টি বিষয় fix করা হয়েছে:**

1. `CalendarDays`, `Clock3`, `User` unused imports সরানো হয়েছে।
2. `RecentShipments`, `RecentEmergencies`, `RecentTemperatureAlerts`, `RecentActivities`-এ সরাসরি নির্দিষ্ট TypeScript interfaces ব্যবহার করা হয়েছে।
3. `.map()` ও `.reduce()` callback-গুলো explicit type পেয়েছে।

একটি গুরুত্বপূর্ণ বিষয়: Backend-এর `app.ts`-এ Dashboard route register না থাকলে build সফল হলেও Dashboard API request 404 দিতে পারে।

Build result পাঠাও। এরপর Backend route registration ও Postman response যাচাই করব।

<!-- Original message ID: c994c808-7162-4ce3-b66c-43feb9cd4376 -->

---

## Conversation 25: Greeting in Bengali (24)

- **Conversation ID:** `6b292b2e-cfa8-83ec-aa69-ca4837a2fd96`
- **Started:** 2026-12-21 19:35:44 BDT
- **Last included message:** 2026-12-22 11:04:50 BDT
- **Visible messages included:** 137

### 1. ChatGPT response — 2026-12-21 19:12:11 BDT

তোমার সর্বশেষ Build output অনুযায়ী এখন মূল সমস্যা `DashboardPage.tsx`-এর TypeScript typing-এ।

আগের code-এ `ReturnType<typeof useGetDashboardSummaryQuery>` দিয়ে recent data-এর type বের করার চেষ্টা করেছি। তোমার TypeScript configuration-এ সেটি ঠিকভাবে infer হচ্ছে না। ফলে `.map()` এবং `.reduce()`-এর callback parameters implicit `any` হয়ে যাচ্ছে।

এবার সরাসরি `dashboard.types.ts` থেকে প্রতিটি recent data-এর interface import করব। পাশাপাশি unused imports সরিয়ে দেব।

`CreateEmergencyModal.tsx`-এর আগের চারটি error সর্বশেষ Build output-এ আর নেই।

## Complete fixed `DashboardPage.tsx`

Path: `apps/web/src/pages/DashboardPage.tsx`

আগের সম্পূর্ণ code replace করো।

<CodeBlock language="tsx" editable>
import type { LucideIcon } from "lucide-react";

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  LoaderCircle,
  MapPin,
  Package,
  RefreshCw,
  Route,
  ShieldCheck,
  Snowflake,
  Thermometer,
  Truck,
  Workflow,
  Zap,
} from "lucide-react";

import { Link } from "react-router";

import { useGetDashboardSummaryQuery } from "../redux/api/dashboardApi";

import type {
  DashboardRecentShipment,
  DashboardRecentEmergency,
  DashboardRecentTemperatureAlert,
  DashboardRecentActivity,
} from "../redux/types/dashboard.types";

// =========================================
// TYPES
// =========================================

interface Metric {
  label: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  iconClass: string;
  iconBg: string;
}

interface QuickAction {
  title: string;
  description: string;
  path: string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

// =========================================
// HELPERS
// =========================================

function formatNumber(
  value: number | undefined
): string {
  return typeof value === "number"
    ? value.toLocaleString()
    : "—";
}

function formatDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatAction(action: string): string {
  return action
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getStatusColor(status: string): string {
  switch (status) {
    case "DELIVERED":
    case "RESOLVED":
    case "EXECUTED":
    case "AVAILABLE":
      return "bg-emerald-50 text-emerald-700";

    case "DISRUPTED":
    case "CANCELLED":
    case "CRITICAL":
    case "DISABLED":
      return "bg-red-50 text-red-700";

    case "IN_TRANSIT":
    case "BOOKED":
    case "ACKNOWLEDGED":
    case "APPROVED":
      return "bg-blue-50 text-blue-700";

    case "ACTION_REQUIRED":
    case "OPEN":
    case "PROPOSED":
    case "MAINTENANCE":
      return "bg-amber-50 text-amber-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

// =========================================
// STATIC CONFIGURATION
// =========================================

const quickActions: QuickAction[] = [
  {
    title: "Shipment Management",
    description: "Create and manage cargo bookings.",
    path: "/shipments",
    icon: Package,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Truck Management",
    description: "Monitor fleet and pallet capacity.",
    path: "/trucks",
    icon: Truck,
    color: "text-cyan-700",
    bg: "bg-cyan-50",
  },
  {
    title: "Emergency Center",
    description: "Review disruptions and triage.",
    path: "/emergencies",
    icon: AlertTriangle,
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    title: "Rescue Planner",
    description: "Review and manage rescue plans.",
    path: "/rescue",
    icon: Workflow,
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
  {
    title: "Temperature Monitoring",
    description: "Monitor temperature readings and alerts.",
    path: "/temperature",
    icon: Thermometer,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Audit Logs",
    description: "Review system activity and history.",
    path: "/audit-logs",
    icon: ClipboardList,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
];

const workflowSteps = [
  {
    number: "01",
    title: "Booking",
    description: "Shipment request",
    icon: Package,
  },
  {
    number: "02",
    title: "Allocation",
    description: "Compatible truck slots",
    icon: Boxes,
  },
  {
    number: "03",
    title: "Monitoring",
    description: "Temperature & route",
    icon: Thermometer,
  },
  {
    number: "04",
    title: "Rescue",
    description: "Emergency reallocation",
    icon: Route,
  },
];

// =========================================
// METRIC CARD
// =========================================

function MetricCard({
  metric,
}: {
  metric: Metric;
}) {
  const Icon = metric.icon;

  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_8px_rgba(15,23,42,0.025)] transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/50">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[12px] font-semibold text-slate-500">
            {metric.label}
          </p>

          <h3 className="mt-4 text-[32px] font-bold tracking-tight text-slate-900">
            {metric.value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${metric.iconBg} ${metric.iconClass}`}
        >
          <Icon size={21} strokeWidth={1.9} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

        <span className="text-[10px] font-medium text-slate-400">
          {metric.caption}
        </span>
      </div>
    </div>
  );
}

// =========================================
// SECTION HEADER
// =========================================

function SectionHeader({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div>
        <h2 className="text-sm font-bold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
        <Icon size={18} />
      </div>
    </div>
  );
}

// =========================================
// STATUS BADGE
// =========================================

function StatusBadge({
  status,
}: {
  status: string;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusColor(
        status
      )}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

// =========================================
// RECENT SHIPMENTS
// =========================================

function RecentShipments({
  shipments,
}: {
  shipments: DashboardRecentShipment[];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <SectionHeader
          title="Recent Shipments"
          description="Latest shipment records"
          icon={Package}
        />

        <Link
          to="/shipments"
          className="mb-5 inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {shipments.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent shipments found.
        </div>
      ) : (
        <div className="space-y-4">
          {shipments.map(
            (shipment: DashboardRecentShipment) => (
              <div
                key={shipment._id}
                className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                    <Package size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {shipment.shipmentNumber}
                    </p>

                    <p className="mt-1 truncate text-[10px] text-slate-500">
                      {shipment.customerName} · {shipment.cargoType}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-400">
                      {shipment.allocatedPallets}/
                      {shipment.palletCount} pallets allocated
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <StatusBadge status={shipment.status} />

                  <span className="text-[10px] text-slate-400">
                    {formatDate(shipment.createdAt)}
                  </span>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
}

// =========================================
// RECENT EMERGENCIES
// =========================================

function RecentEmergencies({
  emergencies,
}: {
  emergencies: DashboardRecentEmergency[];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <SectionHeader
          title="Recent Emergencies"
          description="Latest reported incidents"
          icon={AlertTriangle}
        />

        <Link
          to="/emergencies"
          className="mb-5 inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {emergencies.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent emergencies found.
        </div>
      ) : (
        <div className="space-y-4">
          {emergencies.map(
            (emergency: DashboardRecentEmergency) => {
              const shipmentNumber =
                typeof emergency.shipmentId === "string"
                  ? emergency.shipmentId
                  : emergency.shipmentId.shipmentNumber;

              const totalPallets =
                emergency.affectedTrucks.reduce(
                  (
                    total: number,
                    truck: DashboardRecentEmergency["affectedTrucks"][number]
                  ) => total + truck.palletCount,
                  0
                );

              return (
                <div
                  key={emergency._id}
                  className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">
                      {formatAction(emergency.reason)}
                    </p>

                    <StatusBadge status={emergency.severity} />
                  </div>

                  <p className="mt-1 text-[10px] text-slate-500">
                    Shipment: {shipmentNumber}
                  </p>

                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">
                    {emergency.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={emergency.status} />

                    <span className="text-[10px] text-slate-400">
                      {emergency.affectedTrucks.length} trucks ·{" "}
                      {totalPallets} pallets
                    </span>
                  </div>
                </div>
              );
            }
          )}
        </div>
      )}
    </section>
  );
}

// =========================================
// RECENT TEMPERATURE ALERTS
// =========================================

function RecentTemperatureAlerts({
  alerts,
}: {
  alerts: DashboardRecentTemperatureAlert[];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <SectionHeader
          title="Temperature Alerts"
          description="Latest temperature deviations"
          icon={Thermometer}
        />

        <Link
          to="/temperature"
          className="mb-5 inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {alerts.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No temperature alerts found.
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map(
            (alert: DashboardRecentTemperatureAlert) => {
              const shipmentNumber =
                typeof alert.shipmentId === "string"
                  ? alert.shipmentId
                  : alert.shipmentId.shipmentNumber;

              const truckNumber =
                typeof alert.truckId === "string"
                  ? alert.truckId
                  : alert.truckId.truckNumber;

              return (
                <div
                  key={alert._id}
                  className="border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">
                      {shipmentNumber}
                    </p>

                    <StatusBadge status={alert.status} />
                  </div>

                  <p className="mt-1 text-[10px] text-slate-500">
                    Truck: {truckNumber}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-bold ${
                        alert.condition === "ABOVE_RANGE"
                          ? "text-red-600"
                          : "text-blue-600"
                      }`}
                    >
                      {alert.temperatureCelsius}°C
                    </span>

                    <span className="text-[10px] text-slate-500">
                      Allowed: {alert.minAllowedCelsius}°C to{" "}
                      {alert.maxAllowedCelsius}°C
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-[10px] leading-5 text-slate-500">
                    {alert.message}
                  </p>

                  <p className="mt-2 text-[10px] text-slate-400">
                    {formatDate(alert.triggeredAt)}
                  </p>
                </div>
              );
            }
          )}
        </div>
      )}
    </section>
  );
}

// =========================================
// RECENT AUDIT ACTIVITIES
// =========================================

function RecentActivities({
  activities,
}: {
  activities: DashboardRecentActivity[];
}) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <SectionHeader
          title="Recent Activities"
          description="Latest recorded system events"
          icon={Activity}
        />

        <Link
          to="/audit-logs"
          className="mb-5 inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-cyan-700 hover:text-cyan-900"
        >
          View all
          <ChevronRight size={14} />
        </Link>
      </div>

      {activities.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">
          No recent activities found.
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map(
            (activity: DashboardRecentActivity) => (
              <div
                key={activity._id}
                className="flex items-start gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
              >
                <div className="mt-0.5 rounded-lg bg-indigo-50 p-2 text-indigo-600">
                  <Activity size={15} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">
                      {formatAction(activity.action)}
                    </p>

                    <span className="text-[10px] text-slate-400">
                      {formatDate(activity.createdAt)}
                    </span>
                  </div>

                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                    {activity.description}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                    <span className="font-semibold text-slate-500">
                      {activity.actor}
                    </span>

                    <span>·</span>

                    <span>{activity.resourceType}</span>
                  </div>
                </div>
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
}

// =========================================
// MAIN DASHBOARD PAGE
// =========================================

export default function DashboardPage() {
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetDashboardSummaryQuery(undefined, {
    pollingInterval: 60000,
    refetchOnReconnect: true,
  });

  const summary = data?.summary;
  const recent = data?.recent;

  // =========================================
  // LIVE METRICS
  // =========================================

  const metrics: Metric[] = [
    {
      label: "Total Shipments",
      value: formatNumber(summary?.shipments.total),
      caption: summary
        ? `${summary.shipments.pending} pending · ${summary.shipments.disrupted} disrupted`
        : "Waiting for live data",
      icon: Package,
      iconClass: "text-blue-600",
      iconBg: "bg-blue-50",
    },
    {
      label: "Available Trucks",
      value: formatNumber(summary?.trucks.available),
      caption: summary
        ? `${summary.trucks.total} total trucks · ${summary.trucks.inTransit} in transit`
        : "Waiting for live data",
      icon: Truck,
      iconClass: "text-cyan-700",
      iconBg: "bg-cyan-50",
    },
    {
      label: "Active Emergencies",
      value: formatNumber(summary?.emergencies.active),
      caption: summary
        ? `${summary.emergencies.critical} critical · ${summary.emergencies.actionRequired} action required`
        : "Waiting for live data",
      icon: AlertTriangle,
      iconClass: "text-amber-600",
      iconBg: "bg-amber-50",
    },
    {
      label: "Rescue Operations",
      value: formatNumber(summary?.rescuePlans.active),
      caption: summary
        ? `${summary.rescuePlans.executed} executed · ${summary.rescuePlans.total} total plans`
        : "Waiting for live data",
      icon: Route,
      iconClass: "text-violet-600",
      iconBg: "bg-violet-50",
    },
  ];

  const quickCounts = [
    {
      label: "In Transit Shipments",
      value: summary?.shipments.inTransit,
      icon: Truck,
      color: "text-cyan-700",
      bg: "bg-cyan-50",
    },
    {
      label: "Delivered Shipments",
      value: summary?.shipments.delivered,
      icon: CheckCircle2,
      color: "text-emerald-700",
      bg: "bg-emerald-50",
    },
    {
      label: "Open Temperature Alerts",
      value: summary?.temperatureAlerts.open,
      icon: Thermometer,
      color: "text-red-600",
      bg: "bg-red-50",
    },
    {
      label: "Action Required",
      value: summary?.emergencies.actionRequired,
      icon: AlertCircle,
      color: "text-amber-700",
      bg: "bg-amber-50",
    },
  ];

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="mx-auto max-w-[1450px] space-y-8">
      {/* PAGE INTRODUCTION */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-700">
              Operations control center
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[30px]">
            Operations Overview
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Your centralized workspace for cold-chain cargo,
            fleet capacity and emergency response.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
              isError
                ? "border-red-200 bg-red-50"
                : isLoading
                  ? "border-amber-200 bg-amber-50"
                  : "border-emerald-200 bg-emerald-50"
            }`}
          >
            {isLoading ? (
              <LoaderCircle
                size={14}
                className="animate-spin text-amber-600"
              />
            ) : isError ? (
              <AlertCircle
                size={14}
                className="text-red-600"
              />
            ) : (
              <CheckCircle2
                size={14}
                className="text-emerald-600"
              />
            )}

            <span
              className={`text-[11px] font-semibold ${
                isError
                  ? "text-red-700"
                  : isLoading
                    ? "text-amber-700"
                    : "text-emerald-700"
              }`}
            >
              {isError
                ? "Backend unavailable"
                : isLoading
                  ? "Loading live data"
                  : "Live data connected"}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={isFetching ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </section>

      {/* ERROR MESSAGE */}

      {isError && (
        <section className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle
            size={19}
            className="mt-0.5 shrink-0 text-red-600"
          />

          <div>
            <p className="text-sm font-semibold text-red-800">
              Unable to load dashboard data
            </p>

            <p className="mt-1 text-xs leading-5 text-red-700">
              Check whether the Dashboard API route is registered
              and the backend is running.
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-2 text-xs font-bold text-red-800 underline"
            >
              Retry request
            </button>
          </div>
        </section>
      )}

      {/* HERO */}

      <section className="relative isolate overflow-hidden rounded-[26px] bg-[#101e32] shadow-xl shadow-slate-900/10">
        <div className="pointer-events-none absolute -right-20 -top-36 h-[400px] w-[400px] rounded-full border border-cyan-300/10" />

        <div className="pointer-events-none absolute -right-5 -top-20 h-[310px] w-[310px] rounded-full border border-cyan-300/[0.08]" />

        <div className="pointer-events-none absolute -bottom-48 left-[38%] h-[400px] w-[400px] rounded-full bg-cyan-500/[0.07] blur-3xl" />

        <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:p-10">
          {/* Hero copy */}

          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.08] px-3 py-1.5">
              <Snowflake size={14} className="text-cyan-300" />

              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-200">
                Intelligent cold-chain operations
              </span>
            </div>

            <h2 className="mt-6 text-balance text-[30px] font-bold leading-[1.2] tracking-tight text-white sm:text-[38px]">
              Keep cargo moving.
              <span className="block text-cyan-300">
                Keep every pallet protected.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-300">
              Manage temperature-controlled shipments,
              optimize pallet-level truck capacity and
              coordinate emergency rescue workflows from
              one operational console.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/shipments"
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-5 py-3 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5 hover:bg-cyan-300"
              >
                Manage shipments
                <ArrowRight size={16} />
              </Link>

              <Link
                to="/emergencies"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Emergency center
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>

          {/* Hero visual */}

          <div className="relative mx-auto w-full max-w-[430px]">
            <div className="absolute inset-5 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative rounded-[24px] border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Platform workflow
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Cargo movement
                  </p>
                </div>

                <div className="rounded-xl border border-cyan-300/20 bg-cyan-300/10 p-2.5 text-cyan-300">
                  <Activity size={19} />
                </div>
              </div>

              <div className="mt-7 grid grid-cols-[1fr_44px_1fr] items-center gap-2">
                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                  <MapPin size={19} className="text-cyan-300" />

                  <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Origin
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Hub A
                  </p>
                </div>

                <div className="flex justify-center text-cyan-300">
                  <ArrowRight size={22} />
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-950/40 p-3">
                  <MapPin size={19} className="text-emerald-300" />

                  <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Destination
                  </p>

                  <p className="mt-1 text-sm font-semibold text-white">
                    Hub B
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/40 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck size={17} className="text-cyan-300" />

                    <span className="text-xs font-semibold text-slate-200">
                      Fleet availability
                    </span>
                  </div>

                  <span className="text-sm font-bold text-cyan-300">
                    {formatNumber(summary?.trucks.available)}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div
                      key={index}
                      className={`h-2.5 flex-1 rounded-full ${
                        summary &&
                        index < Math.min(
                          8,
                          summary.trucks.available
                        )
                          ? "bg-cyan-400"
                          : "bg-slate-700"
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-2 text-[10px] text-slate-400">
                  Available trucks · {formatNumber(summary?.trucks.total)} total fleet
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-300/10 bg-emerald-300/[0.06] px-3 py-2.5">
                <ShieldCheck
                  size={16}
                  className="shrink-0 text-emerald-300"
                />

                <p className="text-[10px] font-medium text-emerald-100">
                  Capacity-safe allocation and controlled rescue workflow
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OPERATIONAL METRICS */}

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Operational metrics
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Global statistics across your cold-chain operations.
            </p>
          </div>

          {data?.generatedAt && (
            <span className="hidden text-[10px] text-slate-400 sm:block">
              Updated: {formatDate(data.generatedAt)}
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <MetricCard
              key={metric.label}
              metric={metric}
            />
          ))}
        </div>
      </section>

      {/* QUICK GLOBAL COUNTS */}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {quickCounts.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div>
                <p className="text-[11px] font-semibold text-slate-500">
                  {item.label}
                </p>

                <p className="mt-2 text-xl font-bold text-slate-900">
                  {formatNumber(item.value)}
                </p>
              </div>

              <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </section>

      {/* SHIPMENT STATUS BREAKDOWN */}

      <section className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Shipment Overview"
            description="Global shipment status breakdown"
            icon={Package}
          />

          <div className="space-y-4">
            {[
              {
                label: "Pending",
                value: summary?.shipments.pending,
                color: "bg-amber-500",
              },
              {
                label: "Booked",
                value: summary?.shipments.booked,
                color: "bg-blue-500",
              },
              {
                label: "In Transit",
                value: summary?.shipments.inTransit,
                color: "bg-cyan-500",
              },
              {
                label: "Disrupted",
                value: summary?.shipments.disrupted,
                color: "bg-red-500",
              },
              {
                label: "Delivered",
                value: summary?.shipments.delivered,
                color: "bg-emerald-500",
              },
              {
                label: "Cancelled",
                value: summary?.shipments.cancelled,
                color: "bg-slate-400",
              },
            ].map((item) => {
              const total = summary?.shipments.total ?? 0;

              const percentage =
                total > 0 && typeof item.value === "number"
                  ? (item.value / total) * 100
                  : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600">
                      {item.label}
                    </span>

                    <span className="text-xs font-bold tabular-nums text-slate-900">
                      {formatNumber(item.value)}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Emergency overview */}

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Emergency Overview"
            description="Global emergency status breakdown"
            icon={AlertTriangle}
          />

          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: "Total Emergencies",
                value: summary?.emergencies.total,
                color: "bg-slate-100 text-slate-700",
              },
              {
                label: "Active",
                value: summary?.emergencies.active,
                color: "bg-blue-50 text-blue-700",
              },
              {
                label: "Critical",
                value: summary?.emergencies.critical,
                color: "bg-red-50 text-red-700",
              },
              {
                label: "Action Required",
                value: summary?.emergencies.actionRequired,
                color: "bg-amber-50 text-amber-700",
              },
              {
                label: "Reported",
                value: summary?.emergencies.reported,
                color: "bg-cyan-50 text-cyan-700",
              },
              {
                label: "Investigating",
                value: summary?.emergencies.investigating,
                color: "bg-violet-50 text-violet-700",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 p-4"
              >
                <p className="text-[10px] font-semibold text-slate-500">
                  {item.label}
                </p>

                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {formatNumber(item.value)}
                </p>

                <span
                  className={`mt-2 inline-flex rounded-full px-2 py-1 text-[9px] font-semibold ${item.color}`}
                >
                  Global count
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RECENT OPERATIONAL RECORDS */}

      <section className="grid gap-5 xl:grid-cols-2">
        <RecentShipments
          shipments={recent?.shipments ?? []}
        />

        <RecentEmergencies
          emergencies={recent?.emergencies ?? []}
        />

        <RecentTemperatureAlerts
          alerts={recent?.temperatureAlerts ?? []}
        />

        <RecentActivities
          activities={recent?.activities ?? []}
        />
      </section>

      {/* WORKFLOW & TEMPERATURE PROFILES */}
