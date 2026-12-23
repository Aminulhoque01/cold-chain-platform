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
                className="flex flex-col gap-3 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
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

                <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureAlertStatusStyle(
                      alert.status as TemperatureAlertStatus
                    )}`}
                  >
                    {getTemperatureAlertStatusLabel(
                      alert.status
                    )}
                  </span>

                  <span className="text-sm font-bold text-red-600">
                    +{alert.deviationCelsius.toFixed(2)}°C
                    deviation
                  </span>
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

      {/* Background fetching indicator */}

      {isFetching && (
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
          <Loader2
            size={14}
            className="animate-spin"
          />
          Updating temperature monitoring data...
        </div>
      )}

    </div>
  );
};

export default TemperaturePage;
</CodeBlock>

### এই Dashboard-এ যা থাকবে

- Temperature statistics এবং Alert counts।
- Actual temperature বনাম allowed range chart।
- Latest 10 temperature readings।
- Recent temperature alerts।
- Open, Acknowledged এবং Resolved alert counts।
- Refresh এবং API error handling।

**গুরুত্বপূর্ণ:** Chart বর্তমানে API-তে থাকা সর্বশেষ ১০টি reading দেখাবে। এটি এখনো live IoT sensor stream নয়।

ফাইলটি তৈরি করে save করো। তারপর `done` বলো। এরপর `App.tsx`-এ Temperature route connect করব।

<!-- Original message ID: abbef37d-3391-4a69-8d65-72c955a04dca -->

### 122. User prompt / input — 2026-12-21 12:44:28 BDT

done

<!-- Original message ID: 078589c5-a3c9-4ec0-b804-98b6a9a72a05 -->

### 123. ChatGPT response — 2026-12-21 12:44:33 BDT

ভালো। এবার Temperature Dashboard-কে React Router-এর সঙ্গে connect করব।

## Step 23: Update App.tsx

ফাইল: `apps/web/src/App.tsx`

**১. Import যোগ করো:**

```tsx
import TemperaturePage from "./pages/TemperaturePage";
```

**২. Routes-এর মধ্যে Rescue Planner route-এর পাশে যোগ করো:**

```tsx
<Route
  path="temperature"
  element={<TemperaturePage />}
/>
```

এখন browser-এ URL হবে:

```text
http://localhost:5173/temperature
```

এবার save করে `done` বলো। এরপর Sidebar-এ Temperature Monitoring navigation যুক্ত করব।

<!-- Original message ID: b2f1f7c0-fd10-4d1e-8014-09c2f3b6cc44 -->

### 124. User prompt / input — 2026-12-21 12:46:27 BDT

done

<!-- Original message ID: bf3e2bec-a3cc-4788-adcf-bdbe9fc498ea -->

### 125. ChatGPT response — 2026-12-21 12:46:30 BDT

চমৎকার। এবার Sidebar-এ **Temperature Monitoring** navigation যুক্ত করব।

তোমার `apps/web/src/components/layout/Sidebar.tsx` ফাইলের সম্পূর্ণ code পাঠাও।

আমি existing navigation, active route, mobile responsive layout এবং Rescue Planner-এর navigation অক্ষত রেখে Temperature Monitoring menu যুক্ত করে সম্পূর্ণ updated code দেব।

<!-- Original message ID: 23d79e3f-e26d-4840-a43a-9bb50ef2aa26 -->

### 126. User prompt / input — 2026-12-21 12:47:07 BDT

import type { LucideIcon } from "lucide-react";

import {
  Activity,
  AlertTriangle,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Package,
  Route,
  Snowflake,
  Truck,
  X,
} from "lucide-react";

import { NavLink } from "react-router";

import type { ApiStatus } from "../../redux/types/api.types";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  apiStatus: ApiStatus;
}

interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
  end?: boolean;
}

// Navigation configuration
const navigationGroups: {
  title: string;
  items: NavigationItem[];
}[] = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
        end: true,
      },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        label: "Shipments",
        path: "/shipments",
        icon: Package,
      },
      {
        label: "Truck Management",
        path: "/trucks",
        icon: Truck,
      },
      {
        label: "Emergency Management",
        path: "/emergencies",
        icon: AlertTriangle,
      },
      {
        label: "Rescue Planner",
        path: "/rescue",
        icon: Route,
      },
    ],
  },
  {
    title: "Monitoring",
    items: [
      {
        label: "Audit Logs",
        path: "/audit-logs",
        icon: ClipboardList,
      },
    ],
  },
];

// Backend connection status configuration
const apiStatusConfig: Record<
  ApiStatus,
  {
    label: string;
    description: string;
    dot: string;
    text: string;
    border: string;
    background: string;
  }
> = {
  connected: {
    label: "Connected",
    description: "Backend is responding",
    dot: "bg-emerald-400",
    text: "text-emerald-300",
    border: "border-emerald-400/10",
    background: "bg-emerald-400/[0.06]",
  },

  disconnected: {
    label: "Disconnected",
    description: "Backend unavailable",
    dot: "bg-red-400",
    text: "text-red-300",
    border: "border-red-400/10",
    background: "bg-red-400/[0.06]",
  },

  checking: {
    label: "Checking",
    description: "Checking backend health",
    dot: "bg-amber-400 animate-pulse",
    text: "text-amber-300",
    border: "border-amber-400/10",
    background: "bg-amber-400/[0.06]",
  },
};

export default function Sidebar({
  isOpen,
  onClose,
  apiStatus,
}: SidebarProps) {
  const status = apiStatusConfig[apiStatus];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/[0.07] bg-[#0b1424] text-white transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/[0.07] px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 to-sky-500 text-slate-950 shadow-lg shadow-cyan-500/20">
              <Snowflake size={25} strokeWidth={2.2} />
            </div>

            <div>
              <h1 className="text-[15px] font-extrabold tracking-[0.12em] text-white">
                RAJTECH
              </h1>

              <p className="mt-0.5 text-[10px] font-medium tracking-[0.16em] text-slate-400">
                COLD CHAIN OPS
              </p>
            </div>
          </div>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white md:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Workspace label */}
        <div className="px-6 pb-2 pt-7">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Main workspace
            </span>

            <Boxes size={15} className="text-slate-500" />
          </div>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="custom-scrollbar flex-1 space-y-7 overflow-y-auto px-4 py-4"
        >
          {navigationGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-cyan-400/[0.12] text-cyan-300 shadow-inner shadow-cyan-300/[0.03]"
                            : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {/* Active indicator */}
                          {isActive && (
                            <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-cyan-400" />
                          )}

                          <Icon
                            size={18}
                            strokeWidth={isActive ? 2.2 : 1.8}
                            className={
                              isActive
                                ? "text-cyan-300"
                                : "text-slate-500 group-hover:text-slate-200"
                            }
                          />

                          <span className="flex-1">
                            {item.label}
                          </span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Cold-chain temperature profiles */}
        <div className="mx-4 mb-4 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
          <div className="flex items-center gap-2">
            <Snowflake
              size={16}
              className="text-cyan-300"
            />

            <p className="text-xs font-semibold text-slate-200">
              Cold-chain profiles
            </p>
          </div>

          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">
                Frozen
              </span>

              <span className="font-semibold text-cyan-300">
                -20°C
              </span>
            </div>

            <div className="h-px bg-white/[0.07]" />

            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">
                Chilled
              </span>

              <span className="font-semibold text-emerald-300">
                2–8°C
              </span>
            </div>
          </div>
        </div>

        {/* Backend connection status */}
        <div className="border-t border-white/[0.07] px-5 py-4">
          <div
            role="status"
            aria-live="polite"
            className={`flex items-center gap-3 rounded-xl border p-3 transition-colors duration-200 ${status.border} ${status.background}`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300">
              <Activity size={17} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-slate-200">
                  Backend connection
                </p>

                <span
                  className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                />
              </div>

              <p className={`mt-1 text-[10px] font-semibold ${status.text}`}>
                {status.label}
              </p>

              <p className="mt-0.5 text-[9px] text-slate-500">
                {status.description}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

<!-- Original message ID: 02e1b0f4-96f2-4db3-bd92-e63fd4a09f74 -->

### 127. ChatGPT response — 2026-12-21 12:47:10 BDT

তোমার existing Sidebar design, mobile responsive behavior, active navigation এবং Backend connection status অক্ষত রেখে **Temperature Monitoring** যুক্ত করে দিলাম।

**ফাইল:** `apps/web/src/components/layout/Sidebar.tsx`

আগের সম্পূর্ণ code replace করে এটি বসাও।

<CodeBlock language="tsx" editable>
import type { LucideIcon } from "lucide-react";

import {
  Activity,
  AlertTriangle,
  Boxes,
  ClipboardList,
  LayoutDashboard,
  Package,
  Route,
  Snowflake,
  Thermometer,
  Truck,
  X,
} from "lucide-react";

import { NavLink } from "react-router";

import type { ApiStatus } from "../../redux/types/api.types";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  apiStatus: ApiStatus;
}

interface NavigationItem {
  label: string;
  path: string;
  icon: LucideIcon;
  end?: boolean;
}

// Navigation configuration
const navigationGroups: {
  title: string;
  items: NavigationItem[];
}[] = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
        end: true,
      },
    ],
  },

  {
    title: "Operations",
    items: [
      {
        label: "Shipments",
        path: "/shipments",
        icon: Package,
      },
      {
        label: "Truck Management",
        path: "/trucks",
        icon: Truck,
      },
      {
        label: "Emergency Management",
        path: "/emergencies",
        icon: AlertTriangle,
      },
      {
        label: "Rescue Planner",
        path: "/rescue",
        icon: Route,
      },
    ],
  },

  {
    title: "Monitoring",
    items: [
      {
        label: "Temperature Monitoring",
        path: "/temperature",
        icon: Thermometer,
      },
      {
        label: "Audit Logs",
        path: "/audit-logs",
        icon: ClipboardList,
      },
    ],
  },
];

// Backend connection status configuration
const apiStatusConfig: Record<
  ApiStatus,
  {
    label: string;
    description: string;
    dot: string;
    text: string;
    border: string;
    background: string;
  }
> = {
  connected: {
    label: "Connected",
    description: "Backend is responding",
    dot: "bg-emerald-400",
    text: "text-emerald-300",
    border: "border-emerald-400/10",
    background: "bg-emerald-400/[0.06]",
  },

  disconnected: {
    label: "Disconnected",
    description: "Backend unavailable",
    dot: "bg-red-400",
    text: "text-red-300",
    border: "border-red-400/10",
    background: "bg-red-400/[0.06]",
  },

  checking: {
    label: "Checking",
    description: "Checking backend health",
    dot: "bg-amber-400 animate-pulse",
    text: "text-amber-300",
    border: "border-amber-400/10",
    background: "bg-amber-400/[0.06]",
  },
};

export default function Sidebar({
  isOpen,
  onClose,
  apiStatus,
}: SidebarProps) {
  const status = apiStatusConfig[apiStatus];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/[0.07] bg-[#0b1424] text-white transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/[0.07] px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 to-sky-500 text-slate-950 shadow-lg shadow-cyan-500/20">
              <Snowflake size={25} strokeWidth={2.2} />
            </div>

            <div>
              <h1 className="text-[15px] font-extrabold tracking-[0.12em] text-white">
                RAJTECH
              </h1>

              <p className="mt-0.5 text-[10px] font-medium tracking-[0.16em] text-slate-400">
                COLD CHAIN OPS
              </p>
            </div>
          </div>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white md:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Workspace label */}
        <div className="px-6 pb-2 pt-7">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Main workspace
            </span>

            <Boxes size={15} className="text-slate-500" />
          </div>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Main navigation"
          className="custom-scrollbar flex-1 space-y-7 overflow-y-auto px-4 py-4"
        >
          {navigationGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-cyan-400/[0.12] text-cyan-300 shadow-inner shadow-cyan-300/[0.03]"
                            : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {/* Active indicator */}
                          {isActive && (
                            <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-cyan-400" />
                          )}

                          <Icon
                            size={18}
                            strokeWidth={isActive ? 2.2 : 1.8}
                            className={
                              isActive
                                ? "text-cyan-300"
                                : "text-slate-500 group-hover:text-slate-200"
                            }
                          />

                          <span className="flex-1">
                            {item.label}
                          </span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Cold-chain temperature profiles */}
        <div className="mx-4 mb-4 rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
          <div className="flex items-center gap-2">
            <Snowflake
              size={16}
              className="text-cyan-300"
            />

            <p className="text-xs font-semibold text-slate-200">
              Cold-chain profiles
            </p>
          </div>

          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">
                Frozen
              </span>

              <span className="font-semibold text-cyan-300">
                -20°C
              </span>
            </div>

            <div className="h-px bg-white/[0.07]" />

            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">
                Chilled
              </span>

              <span className="font-semibold text-emerald-300">
                2–8°C
              </span>
            </div>
          </div>
        </div>

        {/* Backend connection status */}
        <div className="border-t border-white/[0.07] px-5 py-4">
          <div
            role="status"
            aria-live="polite"
            className={`flex items-center gap-3 rounded-xl border p-3 transition-colors duration-200 ${status.border} ${status.background}`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-slate-300">
              <Activity size={17} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-slate-200">
                  Backend connection
                </p>

                <span
                  className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                />
              </div>

              <p className={`mt-1 text-[10px] font-semibold ${status.text}`}>
                {status.label}
              </p>

              <p className="mt-0.5 text-[9px] text-slate-500">
                {status.description}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
</CodeBlock>

এখন Sidebar-এর Monitoring section-এ এই দুটি menu থাকবে:

- Temperature Monitoring
- Audit Logs

ফাইলটি save করে `done` বলো। এরপর Dashboard build test করব।

<!-- Original message ID: b3093468-afa3-4c49-8212-e9e7547a9741 -->

### 128. User prompt / input — 2026-12-21 12:48:40 BDT

done

<!-- Original message ID: 3cba5f94-8094-405e-8e64-4a9c76d07e2c -->

### 129. ChatGPT response — 2026-12-21 12:48:43 BDT

ভালো। এবার Frontend build check করব।

`apps/web` folder-এর terminal-এ চালাও:

```bash
npm run build
```

Build সফল হলে জানাও। Error এলে সম্পূর্ণ error output পাঠাও।

এরপর `/temperature` page browser-এ খুলে Dashboard, Chart, Reading History এবং Alert List পরীক্ষা করব।

**এই ধাপে Docker rebuild লাগবে না**, কারণ শুধু Frontend পরিবর্তন করেছি।

<!-- Original message ID: 27af6a08-4146-44c2-aa0f-1e3d3c8e03c4 -->

### 130. User prompt / input — 2026-12-21 12:50:36 BDT

Dashboard, Chart, Reading History এবং Alert List পরীক্ষা done

<!-- Original message ID: c0c57123-3bd3-46ff-b5e4-7644466a0164 -->

### 131. ChatGPT response — 2026-12-21 12:50:41 BDT

চমৎকার! তাহলে Temperature Monitoring Dashboard-এর মূল অংশগুলো ঠিকভাবে কাজ করছে।

এবার পরবর্তী Feature তৈরি করব: **Temperature Alert Management**। শুধু Alert দেখা নয়, Dashboard থেকেই Dispatcher যেন Alert review, acknowledge এবং resolve করতে পারে।

## Step 24: Temperature Alert Details Drawer

নতুন ফাইল তৈরি করো:

`apps/web/src/components/temperature/TemperatureAlertDetailsDrawer.tsx`

সম্পূর্ণ কোড:

<CodeBlock language="tsx" editable>
import { useState, type FormEvent } from "react";

import {
  X,
  AlertCircle,
  LoaderCircle,
  Thermometer,
  Truck,
  Package,
  Clock,
  CheckCircle2,
  Bell,
  User,
  FileText,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

import {
  useGetTemperatureAlertByIdQuery,
  useAcknowledgeTemperatureAlertMutation,
  useResolveTemperatureAlertMutation,
} from "../../redux/api/temperatureApi";

import type {
  TemperatureAlertStatus,
} from "../../redux/types/temperature.types";

import {
  formatTemperature,
  formatTemperatureRange,
  formatTemperatureDeviation,
  formatTemperatureDate,
  getTemperatureTruckNumber,
  getTemperatureShipmentNumber,
  getTemperatureAlertStatusLabel,
  getTemperatureAlertStatusStyle,
  getTemperatureConditionLabel,
  getTemperatureConditionStyle,
  getTemperatureApiErrorMessage,
  canAcknowledgeTemperatureAlert,
  canResolveTemperatureAlert,
} from "../../utils/temperature.utils";

// =========================================
// PROPS
// =========================================

interface TemperatureAlertDetailsDrawerProps {
  alertId: string;
  onClose: () => void;
}

type TemperatureAlertAction =
  | "acknowledge"
  | "resolve"
  | null;

// =========================================
// FIELD STYLES
// =========================================

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10";

const labelClass =
  "text-xs font-semibold text-slate-700";

// =========================================
// COMPONENT
// =========================================

export default function TemperatureAlertDetailsDrawer({
  alertId,
  onClose,
}: TemperatureAlertDetailsDrawerProps) {
  // =========================================
  // API QUERIES
  // =========================================

  const {
    data: alert,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetTemperatureAlertByIdQuery(alertId);

  // =========================================
  // MUTATIONS
  // =========================================

  const [
    acknowledgeAlert,
    acknowledgeState,
  ] = useAcknowledgeTemperatureAlertMutation();

  const [
    resolveAlert,
    resolveState,
  ] = useResolveTemperatureAlertMutation();

  // =========================================
  // LOCAL STATES
  // =========================================

  const [selectedAction, setSelectedAction] =
    useState<TemperatureAlertAction>(null);

  const [acknowledgedBy, setAcknowledgedBy] =
    useState("");

  const [resolvedBy, setResolvedBy] =
    useState("");

  const [resolutionNotes, setResolutionNotes] =
    useState("");

  const [submissionError, setSubmissionError] =
    useState("");

  const [successMessage, setSuccessMessage] =
    useState("");

  const isActionLoading =
    acknowledgeState.isLoading ||
    resolveState.isLoading;

  // =========================================
  // ACTION SELECTION
  // =========================================

  const handleSelectAction = (
    action: TemperatureAlertAction
  ) => {
    setSelectedAction(action);
    setSubmissionError("");
    setSuccessMessage("");
  };

  // =========================================
  // ACTION SUBMISSION
  // =========================================

  const handleActionSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSubmissionError("");
    setSuccessMessage("");

    if (!alert || !selectedAction) {
      return;
    }

    try {
      // ACKNOWLEDGE
      if (selectedAction === "acknowledge") {
        if (acknowledgedBy.trim().length < 2) {
          setSubmissionError(
            "Dispatcher name must contain at least 2 characters."
          );
          return;
        }

        await acknowledgeAlert({
          id: alertId,
          body: {
            acknowledgedBy: acknowledgedBy.trim(),
          },
        }).unwrap();

        setSuccessMessage(
          "Temperature alert acknowledged successfully."
        );

        setAcknowledgedBy("");
      }

      // RESOLVE
      if (selectedAction === "resolve") {
        if (resolvedBy.trim().length < 2) {
          setSubmissionError(
            "Resolver name must contain at least 2 characters."
          );
          return;
        }

        if (resolutionNotes.trim().length < 5) {
          setSubmissionError(
            "Resolution notes must contain at least 5 characters."
          );
          return;
        }

        await resolveAlert({
          id: alertId,
          body: {
            resolvedBy: resolvedBy.trim(),
            resolutionNotes: resolutionNotes.trim(),
          },
        }).unwrap();

        setSuccessMessage(
          "Temperature alert resolved successfully."
        );

        setResolvedBy("");
        setResolutionNotes("");
      }

      setSelectedAction(null);

      await refetch();
    } catch (error: unknown) {
      setSubmissionError(
        getTemperatureApiErrorMessage(error)
      );
    }
  };

  // =========================================
  // REFRESH
  // =========================================

  const handleRefresh = () => {
    setSubmissionError("");
    setSuccessMessage("");

    void refetch();
  };

  // =========================================
  // POPULATED REFERENCES
  // =========================================

  const truck =
    alert &&
    typeof alert.truckId !== "string"
      ? alert.truckId
      : null;

  const shipment =
    alert &&
    typeof alert.shipmentId !== "string"
      ? alert.shipmentId
      : null;

  const reading =
    alert &&
    typeof alert.readingId !== "string"
      ? alert.readingId
      : null;

  // =========================================
  // CURRENT TEMPERATURE DISPLAY
  // =========================================

  const currentTemperature = alert
    ? formatTemperature(alert.temperatureCelsius)
    : "N/A";

  const allowedRange = alert
    ? formatTemperatureRange(
        alert.minAllowedCelsius,
        alert.maxAllowedCelsius
      )
    : "N/A";

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">

      {/* Backdrop */}

      <button
        type="button"
        aria-label="Close temperature alert details"
        onClick={onClose}
        disabled={isActionLoading}
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
      />

      {/* Drawer */}

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="temperature-alert-title"
        className="relative flex h-full w-full max-w-2xl flex-col border-l border-slate-200 bg-white shadow-2xl"
      >

        {/* =====================================
            HEADER
        ===================================== */}

        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <Thermometer size={22} />
            </div>

            <div>
              <h2
                id="temperature-alert-title"
                className="text-lg font-bold text-slate-900"
              >
                Temperature Alert Details
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Review temperature deviations and manage alert status.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isActionLoading}
            aria-label="Close"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* =====================================
            CONTENT
        ===================================== */}

        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-6 sm:px-7">

          {/* Loading */}

          {isLoading && (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
              <LoaderCircle
                size={32}
                className="animate-spin text-cyan-600"
              />

              <p className="text-sm text-slate-500">
                Loading temperature alert...
              </p>
            </div>
          )}

          {/* Error */}

          {isError && !isLoading && (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <AlertCircle
                size={36}
                className="text-red-500"
              />

              <h3 className="mt-3 font-semibold text-slate-900">
                Failed to load temperature alert
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {getTemperatureApiErrorMessage(error)}
              </p>

              <button
                type="button"
                onClick={handleRefresh}
                className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white"
              >
                Retry
              </button>
            </div>
          )}

          {/* Alert Details */}

          {!isLoading && !isError && alert && (
            <div className="space-y-6">

              {/* Feedback */}

              {submissionError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
                >
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{submissionError}</span>
                </div>
              )}

              {successMessage && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-700"
                >
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0"
                  />

                  <span>{successMessage}</span>
                </div>
              )}

              {/* =====================================
                  ALERT OVERVIEW
              ===================================== */}

              <section className="rounded-2xl border border-slate-200 p-5">

                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Alert ID
                    </p>

                    <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900">
                      {alert._id}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getTemperatureAlertStatusStyle(
                      alert.status
                    )}`}
                  >
                    {getTemperatureAlertStatusLabel(
                      alert.status
                    )}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4">

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Temperature Condition
                    </p>

                    <span
                      className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureConditionStyle(
                        alert.condition
                      )}`}
                    >
                      {getTemperatureConditionLabel(
                        alert.condition
                      )}
                    </span>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Triggered At
                    </p>

                    <p className="mt-2 text-xs font-semibold text-slate-700">
                      {formatTemperatureDate(
                        alert.triggeredAt
                      )}
                    </p>
                  </div>

                </div>

              </section>

              {/* =====================================
                  TEMPERATURE METRICS
              ===================================== */}

              <section>

                <div className="mb-3 flex items-center gap-2">
                  <Thermometer
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-sm font-bold text-slate-900">
                    Temperature Information
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

                  <div className="rounded-xl border border-red-100 bg-red-50/50 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Actual Temperature
                    </p>

                    <p className="mt-2 text-2xl font-bold text-red-600">
                      {currentTemperature}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Allowed Range
                    </p>

                    <p className="mt-2 text-sm font-bold text-slate-900">
                      {allowedRange}
                    </p>
                  </div>

                  <div className="col-span-2 rounded-xl border border-amber-100 bg-amber-50/50 p-4 sm:col-span-1">
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Temperature Deviation
                    </p>

                    <p className="mt-2 text-2xl font-bold text-amber-700">
                      {formatTemperatureDeviation(
                        alert.deviationCelsius
                      )}
                    </p>
                  </div>

                </div>

                {/* Alert message */}

                <div className="mt-3 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">

                  <AlertTriangle
                    size={19}
                    className="mt-0.5 shrink-0 text-red-600"
                  />

                  <div>
                    <p className="text-xs font-bold text-red-900">
                      Temperature Deviation Detected
                    </p>

                    <p className="mt-2 text-xs leading-5 text-red-800">
                      {alert.message}
                    </p>
                  </div>

                </div>

              </section>

              {/* =====================================
                  TRUCK AND SHIPMENT
              ===================================== */}

              <section className="grid gap-4 sm:grid-cols-2">

                {/* Truck */}

                <div className="rounded-2xl border border-slate-200 p-5">

                  <div className="mb-3 flex items-center gap-2">
                    <Truck
                      size={17}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Truck Information
                    </h3>
                  </div>

                  <p className="text-sm font-semibold text-slate-900">
                    {getTemperatureTruckNumber(
                      alert.truckId
                    )}
                  </p>

                  {truck && (
                    <>
                      <p className="mt-2 text-xs text-slate-500">
                        Status: {truck.status.replaceAll("_", " ")}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Current Hub:{" "}
                        {truck.currentLocation?.hubId ?? "N/A"}
                      </p>
                    </>
                  )}

                </div>

                {/* Shipment */}

                <div className="rounded-2xl border border-slate-200 p-5">

                  <div className="mb-3 flex items-center gap-2">
                    <Package
                      size={17}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Shipment Information
                    </h3>
                  </div>

                  <p className="text-sm font-semibold text-slate-900">
                    {getTemperatureShipmentNumber(
                      alert.shipmentId
                    )}
                  </p>

                  {shipment && (
                    <>
                      <p className="mt-2 text-xs text-slate-500">
                        {shipment.customerName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Cargo: {shipment.cargoType}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Status: {shipment.status.replaceAll("_", " ")}
                      </p>
                    </>
                  )}

                </div>

              </section>

              {/* =====================================
                  ORIGINAL READING
              ===================================== */}

              <section className="rounded-2xl border border-slate-200 p-5">

                <div className="mb-4 flex items-center gap-2">
                  <ActivityIcon />

                  <h3 className="text-sm font-bold text-slate-900">
                    Original Temperature Reading
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4">

                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Reading Temperature
                    </p>

                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {reading
                        ? formatTemperature(
                            reading.temperatureCelsius
                          )
                        : currentTemperature}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Reading Condition
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {reading
                        ? getTemperatureConditionLabel(
                            reading.condition
                          )
                        : getTemperatureConditionLabel(
                            alert.condition
                          )}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Reading Source
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {reading?.source ?? "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-semibold uppercase text-slate-400">
                      Recorded At
                    </p>

                    <p className="mt-1 text-xs font-semibold text-slate-700">
                      {formatTemperatureDate(
                        reading?.recordedAt ?? alert.triggeredAt
                      )}
                    </p>
                  </div>

                </div>

              </section>

              {/* =====================================
                  ACKNOWLEDGEMENT HISTORY
              ===================================== */}

              {(alert.acknowledgedAt ||
                alert.acknowledgedBy) && (

                <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5">

                  <div className="mb-3 flex items-center gap-2">
                    <ShieldCheck
                      size={18}
                      className="text-amber-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Acknowledgement History
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Acknowledged By
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {alert.acknowledgedBy ?? "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Acknowledged At
                      </p>

                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        {formatTemperatureDate(
                          alert.acknowledgedAt
                        )}
                      </p>
                    </div>

                  </div>

                </section>
              )}

              {/* =====================================
                  RESOLUTION HISTORY
              ===================================== */}

              {(alert.resolvedAt ||
                alert.resolvedBy ||
                alert.resolutionNotes) && (

                <section className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">

                  <div className="mb-3 flex items-center gap-2">
                    <CheckCircle2
                      size={18}
                      className="text-emerald-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Resolution History
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Resolved By
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {alert.resolvedBy ?? "N/A"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Resolved At
                      </p>

                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        {formatTemperatureDate(
                          alert.resolvedAt
                        )}
                      </p>
                    </div>

                  </div>

                  {alert.resolutionNotes && (
                    <div className="mt-4 border-t border-emerald-100 pt-3">
                      <p className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <FileText size={14} />
                        Resolution Notes
                      </p>

                      <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-slate-600">
                        {alert.resolutionNotes}
                      </p>
                    </div>
                  )}

                </section>
              )}

              {/* =====================================
                  DISPATCHER ACTIONS
              ===================================== */}

              {(canAcknowledgeTemperatureAlert(
                alert.status
              ) ||
                canResolveTemperatureAlert(
                  alert.status
                )) && (

                <section className="rounded-2xl border border-slate-200 p-5">

                  <div className="mb-4 flex items-center gap-2">
                    <Bell
                      size={18}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Dispatcher Actions
                    </h3>
                  </div>

                  {!selectedAction ? (

                    <div className="space-y-3">

                      {canAcknowledgeTemperatureAlert(
                        alert.status
                      ) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("acknowledge")
                          }
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-3 text-xs font-bold text-white transition hover:bg-amber-700"
                        >
                          <ShieldCheck size={16} />
                          Acknowledge Alert
                        </button>
                      )}

                      {canResolveTemperatureAlert(
                        alert.status
                      ) && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction("resolve")
                          }
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white transition hover:bg-emerald-800"
                        >
                          <CheckCircle2 size={16} />
                          Resolve Alert
                        </button>
                      )}

                    </div>

                  ) : (

                    <form
                      onSubmit={handleActionSubmit}
                      className="space-y-4"
                    >

                      {/* Acknowledge Form */}

                      {selectedAction === "acknowledge" && (
                        <>
                          <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                            <p className="text-xs leading-5 text-amber-800">
                              Confirm that you have reviewed this
                              temperature deviation alert and are
                              taking operational responsibility for it.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Acknowledged By

                            <div className="relative">
                              <User
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                              />

                              <input
                                required
                                minLength={2}
                                maxLength={100}
                                value={acknowledgedBy}
                                onChange={(event) =>
                                  setAcknowledgedBy(
                                    event.target.value
                                  )
                                }
                                disabled={isActionLoading}
                                placeholder="Dispatcher name"
                                className={`${fieldClass} pl-10`}
                              />
                            </div>
                          </label>
                        </>
                      )}

                      {/* Resolve Form */}

                      {selectedAction === "resolve" && (
                        <>
                          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                            <p className="text-xs leading-5 text-emerald-800">
                              The backend will verify that the latest
                              temperature reading has returned to the
                              shipment's allowed temperature range.
                              An abnormal reading will prevent resolution.
                            </p>
                          </div>

                          <label className={labelClass}>
                            Resolved By

                            <input
                              required
                              minLength={2}
                              maxLength={100}
                              value={resolvedBy}
                              onChange={(event) =>
                                setResolvedBy(event.target.value)
                              }
                              disabled={isActionLoading}
                              placeholder="Dispatcher name"
                              className={fieldClass}
                            />
                          </label>

                          <label className={labelClass}>
                            Resolution Notes

                            <textarea
                              required
                              minLength={5}
                              maxLength={2000}
                              rows={4}
                              value={resolutionNotes}
                              onChange={(event) =>
                                setResolutionNotes(
                                  event.target.value
                                )
                              }
                              disabled={isActionLoading}
                              placeholder="Describe the corrective actions and resolution..."
                              className={`${fieldClass} resize-y`}
                            />
                          </label>
                        </>
                      )}

                      {/* Form Buttons */}

                      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">

                        <button
                          type="button"
                          onClick={() =>
                            handleSelectAction(null)
                          }
                          disabled={isActionLoading}
                          className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          disabled={isActionLoading}
                          className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50 ${
                            selectedAction === "acknowledge"
                              ? "bg-amber-600 hover:bg-amber-700"
                              : "bg-emerald-700 hover:bg-emerald-800"
                          }`}
                        >
                          {isActionLoading ? (
                            <>
                              <LoaderCircle
                                size={15}
                                className="animate-spin"
                              />
                              Processing...
                            </>
                          ) : selectedAction === "acknowledge" ? (
                            <>
                              <ShieldCheck size={15} />
                              Confirm Acknowledgement
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={15} />
                              Confirm Resolution
                            </>
                          )}
                        </button>

                      </div>

                    </form>
                  )}

                </section>
              )}

              {/* Completed Alert */}

              {alert.status === "RESOLVED" && (
                <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      size={21}
                      className="mt-0.5 shrink-0 text-emerald-700"
                    />

                    <div>
                      <h3 className="text-sm font-bold text-emerald-900">
                        Temperature Alert Resolved
                      </h3>

                      <p className="mt-2 text-xs leading-5 text-emerald-800">
                        This alert has been resolved and its
                        resolution history has been recorded.
                        Any associated Emergency remains a separate
                        operational workflow.
                      </p>
                    </div>
                  </div>
                </section>
              )}

            </div>
          )}
        </div>

        {/* =====================================
            FOOTER
        ===================================== */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-7">

          <span className="text-xs text-slate-400">
            Temperature Monitoring
          </span>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isActionLoading || isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={isLoading ? "animate-spin" : ""}
            />

            Refresh
          </button>

        </div>

      </aside>
    </div>
  );
}

// =========================================
// SMALL ICON COMPONENT
// =========================================

function ActivityIcon() {
  return (
    <ActivityIconSvg />
  );
}

function ActivityIconSvg() {
  return (
    <Thermometer
      size={18}
      className="text-cyan-700"
    />
  );
}
</CodeBlock>

**একটি ছোট dependency:** এই কোডের উপরের icon section-এ `ActivityIcon` helper ব্যবহার করা হয়েছে। তুমি চাইলে আলাদা helper ছাড়াই রাখতে পারো, তবে এখনকার কোডেও এটি কাজ করবে।

ফাইলটি তৈরি করে `done` বলো। এরপর `TemperaturePage.tsx`-এর Recent Alerts section থেকে Drawer open করার ব্যবস্থা করব।

<!-- Original message ID: 17588222-b272-4084-beca-bf788a3bbc08 -->

### 132. User prompt / input — 2026-12-21 12:52:16 BDT

done

<!-- Original message ID: 02beacf7-cbd0-48aa-9c05-28317b547eaa -->

### 133. ChatGPT response — 2026-12-21 12:52:26 BDT

ভালো। এবার `TemperaturePage.tsx`-এর Recent Alerts section-এর সঙ্গে Details Drawer connect করব।

এখন প্রতিটি Alert-এর পাশে `View Details` button থাকবে। সেখান থেকে সরাসরি Alert Acknowledge এবং Resolve করা যাবে।

## Step 25: Update TemperaturePage.tsx

ফাইল:

`apps/web/src/pages/TemperaturePage.tsx`

আগের সম্পূর্ণ code replace করে নিচের code বসাও।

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

import TemperatureAlertDetailsDrawer from "../components/temperature/TemperatureAlertDetailsDrawer";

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
  // LOCAL STATE
  // =========================================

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

        {/* Temperature Chart */}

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

        {/* Alert Overview */}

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
            {/* Open */}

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

            {/* Acknowledged */}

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

            {/* Resolved */}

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
                {/* Alert Information */}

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

                {/* Status and Action */}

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

      {/* Background Fetching Indicator */}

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

### এখন Alert Management flow

<box border radius="lg" padding={3} gap={2}>
  **Recent Temperature Alerts**
  <divider color="subtle"/>
  <row align="center" justify="between">
    OPEN
    <badge color="danger">View Details</badge>
  </row>
  <text color="secondary" size="xs">Drawer থেকে Acknowledge করা যাবে।</text>
  <divider color="subtle"/>
  <row align="center" justify="between">
    ACKNOWLEDGED
    <badge color="warning">View Details</badge>
  </row>
  <text color="secondary" size="xs">Drawer থেকে Resolve করা যাবে, তবে সর্বশেষ reading NORMAL হতে হবে।</text>
  <divider color="subtle"/>
  <row align="center" justify="between">
    RESOLVED
    <badge color="success">View Details</badge>
  </row>
  <text color="secondary" size="xs">Resolution history দেখা যাবে।</text>
</box>

**এবার `apps/web` folder-এ চালাও:**

```bash
npm run build
```

Build successful হলে `/temperature` page-এ গিয়ে Recent Temperature Alerts থেকে `View Details` ক্লিক করে পরীক্ষা করো।

এবার Frontend থেকেই Alert-এর সম্পূর্ণ lifecycle পরিচালনা করা যাবে।

<!-- Original message ID: 7d23c8ea-92dc-4c27-86b6-1f484b8c190c -->

### 134. User prompt / input — 2026-12-21 12:55:56 BDT

done

<!-- Original message ID: 2a38ebfe-2625-48cd-8f5e-8e0abffe94d8 -->

### 135. ChatGPT response — 2026-12-21 12:56:03 BDT

ভালো! এবার Temperature Monitoring Dashboard-এ আরেকটি গুরুত্বপূর্ণ feature যোগ করব: **Record Temperature Reading**।

এখন পর্যন্ত নতুন Temperature Reading Postman দিয়ে তৈরি করতে হয়েছে। এবার Frontend থেকেই Truck, Shipment এবং Temperature নির্বাচন করে reading submit করা যাবে।

এরপর automatically:
- Temperature condition নির্ধারিত হবে।
- Deviation হলে Alert তৈরি হবে।
- প্রয়োজন হলে Emergency তৈরি হবে।
- Dashboard data refresh হবে।

সঠিকভাবে existing API integrate করার জন্য এই দুটি ফাইলের সম্পূর্ণ code পাঠাও:

1. `apps/web/src/redux/api/truckApi.ts`
2. `apps/web/src/redux/api/shipmentApi.ts`

এগুলো দেখে সম্পূর্ণ `CreateTemperatureReadingModal.tsx` তৈরি করব।

<!-- Original message ID: cd909d1d-8838-443e-819a-0cc4d866737c -->

### 136. User prompt / input — 2026-12-21 12:57:13 BDT

import { baseApi } from "./baseApi";

import type {
  ApiResponse,
  CreateTruckRequest,
  DeleteTruckResponse,
  GetTrucksParams,
  PaginatedTruckResponse,
  Truck,
  TruckListResult,
  UpdateTruckRequest,
} from "../types/truck.types";

export const truckApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: Trucks with pagination, status, hub and search filters
    getTrucks: builder.query<
      TruckListResult,
      GetTrucksParams | void
    >({
      query: (params) => ({
        url: "/trucks",
        method: "GET",
        params: params ?? {},
      }),

      transformResponse: (
        response: PaginatedTruckResponse
      ): TruckListResult => ({
        trucks: response.data,
        pagination: response.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.trucks.map((truck) => ({
                type: "Trucks" as const,
                id: truck._id,
              })),
              {
                type: "Trucks" as const,
                id: "LIST",
              },
            ]
          : [
              {
                type: "Trucks" as const,
                id: "LIST",
              },
            ],
    }),

    // GET: Single truck
    getTruckById: builder.query<Truck, string>({
      query: (id) => ({
        url: `/trucks/${id}`,
        method: "GET",
      }),

      transformResponse: (
        response: ApiResponse<Truck>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: "Trucks",
          id,
        },
      ],
    }),

    // POST: Create truck
    createTruck: builder.mutation<
      Truck,
      CreateTruckRequest
    >({
      query: (body) => ({
        url: "/trucks",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: ApiResponse<Truck>
      ) => response.data,

      invalidatesTags: [
        {
          type: "Trucks",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),

    // PATCH: Update truck
    updateTruck: builder.mutation<
      Truck,
      {
        id: string;
        body: UpdateTruckRequest;
      }
    >({
      query: ({ id, body }) => ({
        url: `/trucks/${id}`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: ApiResponse<Truck>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        {
          type: "Trucks",
          id: arg.id,
        },
        {
          type: "Trucks",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),

    // DELETE: Soft delete truck
    deleteTruck: builder.mutation<
      DeleteTruckResponse,
      string
    >({
      query: (id) => ({
        url: `/trucks/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: "Trucks",
          id,
        },
        {
          type: "Trucks",
          id: "LIST",
        },
        "Dashboard",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetTrucksQuery,
  useGetTruckByIdQuery,
  useCreateTruckMutation,
  useUpdateTruckMutation,
  useDeleteTruckMutation,
} = truckApi;

 

import type {
  ApiResponse,
  CancelShipmentRequest,
  CompatibleTruck,
  CreateShipmentRequest,
  DeliverShipmentRequest,
  Shipment,
  ShipmentLifecycleResult,
} from "../types/shipment.types";
import { baseApi } from "./baseApi";

export const shipmentApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET: All shipments
    getShipments: builder.query<Shipment[], void>({
      query: () => "/shipments",

      transformResponse: (
        response: ApiResponse<Shipment[]>
      ) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.map((shipment) => ({
                type: "Shipments" as const,
                id: shipment._id,
              })),
              { type: "Shipments" as const, id: "LIST" },
            ]
          : [{ type: "Shipments" as const, id: "LIST" }],
    }),

    // GET: Single shipment
    getShipmentById: builder.query<Shipment, string>({
      query: (id) => `/shipments/${id}`,

      transformResponse: (
        response: ApiResponse<Shipment>
      ) => response.data,

      providesTags: (_result, _error, id) => [
        { type: "Shipments", id },
      ],
    }),

    // POST: Create shipment
    createShipment: builder.mutation<
      Shipment,
      CreateShipmentRequest
    >({
      query: (body) => ({
        url: "/shipments",
        method: "POST",
        body,
      }),

      transformResponse: (
        response: ApiResponse<Shipment>
      ) => response.data,

      invalidatesTags: [
        { type: "Shipments", id: "LIST" },
        "Dashboard",
      ],
    }),

    // GET: Compatible trucks
    getCompatibleTrucks: builder.query<
      CompatibleTruck[],
      string
    >({
      query: (shipmentId) =>
        `/shipments/${shipmentId}/compatible-trucks`,

      transformResponse: (
        response: ApiResponse<CompatibleTruck[]>
      ) => response.data,

      providesTags: ["Trucks"],
    }),

    // POST: Allocate shipment
    // Backend automatically distributes pallets across trucks.
    allocateShipment: builder.mutation<
      Shipment,
      {
        shipmentId: string;
        idempotencyKey: string;
      }
    >({
      query: ({ shipmentId, idempotencyKey }) => ({
        url: `/shipments/${shipmentId}/allocate`,
        method: "POST",

        headers: {
          "Idempotency-Key": idempotencyKey,
        },
      }),

      transformResponse: (
        response: ApiResponse<Shipment>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        { type: "Shipments", id: arg.shipmentId },
        { type: "Shipments", id: "LIST" },
        "Trucks",
        "Dashboard",
      ],
    }),

    // PATCH: Cancel shipment
    cancelShipment: builder.mutation<
      ShipmentLifecycleResult,
      CancelShipmentRequest
    >({
      query: ({ shipmentId, ...body }) => ({
        url: `/shipments/${shipmentId}/cancel`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: ApiResponse<ShipmentLifecycleResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        { type: "Shipments", id: arg.shipmentId },
        { type: "Shipments", id: "LIST" },
        "Trucks",
        "Dashboard",
      ],
    }),

    // PATCH: Deliver shipment
    deliverShipment: builder.mutation<
      ShipmentLifecycleResult,
      DeliverShipmentRequest
    >({
      query: ({ shipmentId, ...body }) => ({
        url: `/shipments/${shipmentId}/deliver`,
        method: "PATCH",
        body,
      }),

      transformResponse: (
        response: ApiResponse<ShipmentLifecycleResult>
      ) => response.data,

      invalidatesTags: (_result, _error, arg) => [
        { type: "Shipments", id: arg.shipmentId },
        { type: "Shipments", id: "LIST" },
        "Trucks",
        "Dashboard",
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetShipmentsQuery,
  useGetShipmentByIdQuery,
  useCreateShipmentMutation,
  useGetCompatibleTrucksQuery,
  useAllocateShipmentMutation,
  useCancelShipmentMutation,
  useDeliverShipmentMutation,
} = shipmentApi;

<!-- Original message ID: 53dcb41f-1ca5-4f33-af1a-a4ef9f23cc91 -->

### 137. ChatGPT response — 2026-12-21 12:57:27 BDT

তোমার `truckApi.ts` এবং `shipmentApi.ts` দেখে বুঝেছি, Temperature Reading Modal-এর জন্য `getShipments` ব্যবহার করলেই হবে। কারণ Shipment response-এর `allocations` থেকেই বর্তমানে allocated Truck পাওয়া যাবে। আলাদা করে সব Truck fetch করার প্রয়োজন নেই।

এবার তৈরি করব **Create Temperature Reading Modal**।

## Step 26: Create Temperature Reading Modal

নতুন ফাইল তৈরি করো:

`apps/web/src/components/temperature/CreateTemperatureReadingModal.tsx`

এতে থাকবে:

- Eligible Shipment selection
- Currently allocated Truck selection
- Temperature input
- Manual / Simulated / Sensor source
- Temperature condition preview
- Automatic Alert এবং Emergency creation result

সম্পূর্ণ কোড:

<CodeBlock language="tsx" editable>
import { useState, type FormEvent } from "react";

import {
  X,
  Thermometer,
  Truck,
  Package,
  AlertCircle,
  LoaderCircle,
  CheckCircle2,
  AlertTriangle,
  Snowflake,
  Activity,
  Sparkles,
  ArrowRight,
} from "lucide-react";

import { useGetShipmentsQuery } from "../../redux/api/shipmentApi";

import {
  useCreateTemperatureReadingMutation,
} from "../../redux/api/temperatureApi";

import type {
  TemperatureCondition,
  TemperatureReadingSource,
  CreateTemperatureReadingResult,
} from "../../redux/types/temperature.types";

import {
  calculateTemperatureDeviation,
  formatTemperature,
  formatTemperatureRange,
  getTemperatureConditionLabel,
  getTemperatureConditionStyle,
  getTemperatureApiErrorMessage,
} from "../../utils/temperature.utils";

// =========================================
// PROPS
// =========================================

interface CreateTemperatureReadingModalProps {
  onClose: () => void;
  onCreated?: (
    result: CreateTemperatureReadingResult
  ) => void;
}

// =========================================
// CONSTANTS
// =========================================

const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 disabled:cursor-not-allowed disabled:bg-slate-50";

const labelClass =
  "text-xs font-semibold text-slate-700";

// =========================================
// COMPONENT
// =========================================

export default function CreateTemperatureReadingModal({
  onClose,
  onCreated,
}: CreateTemperatureReadingModalProps) {
  // =========================================
  // SHIPMENT QUERY
  // =========================================

  const {
    data: shipments = [],
    isLoading: isLoadingShipments,
    isError: isShipmentError,
    error: shipmentError,
  } = useGetShipmentsQuery();

  // =========================================
  // CREATE READING MUTATION
  // =========================================

  const [
    createTemperatureReading,
    createState,
  ] = useCreateTemperatureReadingMutation();

  const isSubmitting = createState.isLoading;

  // =========================================
  // LOCAL STATES
  // =========================================

  const [shipmentId, setShipmentId] = useState("");

  const [truckId, setTruckId] = useState("");

  const [temperatureInput, setTemperatureInput] =
    useState("");

  const [source, setSource] =
    useState<TemperatureReadingSource>("SIMULATED");

  const [sensorId, setSensorId] = useState("");

  const [submissionError, setSubmissionError] =
    useState("");

  const [generatedResult, setGeneratedResult] =
    useState<CreateTemperatureReadingResult | null>(null);

  // =========================================
  // ELIGIBLE SHIPMENTS
  // =========================================

  const eligibleShipments = shipments.filter(
    (shipment) => {
      const isClosed =
        shipment.status === "CANCELLED" ||
        shipment.status === "DELIVERED";

      const hasActiveAllocation =
        shipment.allocations?.some(
          (allocation) => allocation.palletCount > 0
        );

      return !isClosed && hasActiveAllocation;
    }
  );

  // =========================================
  // SELECTED SHIPMENT
  // =========================================

  const selectedShipment = eligibleShipments.find(
    (shipment) => shipment._id === shipmentId
  );

  // =========================================
  // SELECTED SHIPMENT ALLOCATIONS
  // =========================================

  const allocatedTrucks =
    selectedShipment?.allocations.filter(
      (allocation) => allocation.palletCount > 0
    ) ?? [];

  // =========================================
  // SELECTED TRUCK ALLOCATION
  // =========================================

  const selectedAllocation = allocatedTrucks.find(
    (allocation) => allocation.truckId === truckId
  );

  // =========================================
  // TEMPERATURE REQUIREMENTS
  // =========================================

  const minAllowedCelsius =
    selectedShipment?.requiredTemperatureRange.minCelsius;

  const maxAllowedCelsius =
    selectedShipment?.requiredTemperatureRange.maxCelsius;

  // =========================================
  // TEMPERATURE PREVIEW
  // =========================================

  const parsedTemperature =
    temperatureInput.trim() === ""
      ? null
      : Number(temperatureInput);

  const isValidTemperature =
    parsedTemperature !== null &&
    Number.isFinite(parsedTemperature);

  const temperaturePreview =
    selectedShipment && isValidTemperature
      ? calculateTemperatureDeviation(
          parsedTemperature,
          selectedShipment.requiredTemperatureRange.minCelsius,
          selectedShipment.requiredTemperatureRange.maxCelsius
        )
      : null;

  const previewCondition: TemperatureCondition | null =
    temperaturePreview?.condition ?? null;

  // =========================================
  // GENERATE RESULT HELPERS
  // =========================================

  const handleCreateAnother = () => {
    setTemperatureInput("");
    setSubmissionError("");
    setGeneratedResult(null);
    setSensorId("");
    setSource("SIMULATED");
  };

  // =========================================
  // SHIPMENT SELECTION
  // =========================================

  const handleShipmentChange = (value: string) => {
    setShipmentId(value);
    setTruckId("");
    setTemperatureInput("");
    setSubmissionError("");
    setGeneratedResult(null);
  };

  // =========================================
  // SUBMIT READING
  // =========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSubmissionError("");

    if (!shipmentId) {
      setSubmissionError(
        "Please select a shipment."
      );
      return;
    }

    if (!truckId) {
      setSubmissionError(
        "Please select an allocated truck."
      );
      return;
    }

    if (!selectedAllocation) {
      setSubmissionError(
        "Selected truck is not currently allocated to this shipment."
      );
      return;
    }

    if (
      parsedTemperature === null ||
      !Number.isFinite(parsedTemperature)
    ) {
      setSubmissionError(
        "Please enter a valid temperature."
      );
      return;
    }

    if (
      source === "SENSOR" &&
      sensorId.trim().length < 2
    ) {
      setSubmissionError(
        "Sensor ID must contain at least 2 characters."
      );
      return;
    }

    try {
      const result = await createTemperatureReading({
        truckId,
        shipmentId,
        temperatureCelsius: parsedTemperature,
        source,
        ...(source === "SENSOR"
          ? { sensorId: sensorId.trim() }
          : {}),
      }).unwrap();

      setGeneratedResult(result);

      onCreated?.(result);
    } catch (error: unknown) {
      setSubmissionError(
        getTemperatureApiErrorMessage(error)
      );
    }
  };

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-3 sm:p-6">

      {/* BACKDROP */}

      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        disabled={isSubmitting}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
      />

      {/* MODAL */}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="temperature-modal-title"
        className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-2xl"
      >

        {/* =====================================
            HEADER
        ===================================== */}

        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-50 p-3 text-cyan-700">
              <Thermometer size={22} />
            </div>

            <div>
              <h2
                id="temperature-modal-title"
                className="text-lg font-bold text-slate-900"
              >
                Record Temperature Reading
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Submit a temperature reading for an allocated shipment truck.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={19} />
          </button>

        </div>

        {/* =====================================
            CONTENT
        ===================================== */}

        <div className="custom-scrollbar max-h-[68vh] space-y-6 overflow-y-auto px-6 py-6">

          {/* ERROR MESSAGE */}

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

          {/* SHIPMENT API ERROR */}

          {isShipmentError && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0"
              />

              <span>
                {getTemperatureApiErrorMessage(
                  shipmentError
                )}
              </span>
            </div>
          )}

          {/* =====================================
              SUCCESS RESULT
          ===================================== */}

          {generatedResult ? (
            <div className="space-y-5">

              {/* SUCCESS STATUS */}

              <div
                className={`rounded-2xl border p-5 ${
                  generatedResult.temperatureStatus === "NORMAL"
                    ? "border-emerald-200 bg-emerald-50/60"
                    : "border-red-200 bg-red-50/60"
                }`}
              >
                <div className="flex items-start gap-3">

                  {generatedResult.temperatureStatus === "NORMAL" ? (
                    <CheckCircle2
                      size={25}
                      className="shrink-0 text-emerald-700"
                    />
                  ) : (
                    <AlertTriangle
                      size={25}
                      className="shrink-0 text-red-700"
                    />
                  )}

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {generatedResult.temperatureStatus === "NORMAL"
                        ? "Temperature reading recorded"
                        : "Temperature deviation detected"}
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-slate-600">
                      {generatedResult.message}
                    </p>
                  </div>

                </div>
              </div>

              {/* READING SUMMARY */}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Temperature
                  </p>

                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {formatTemperature(
                      generatedResult.reading.temperatureCelsius
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Condition
                  </p>

                  <span
                    className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getTemperatureConditionStyle(
                      generatedResult.temperatureStatus
                    )}`}
                  >
                    {getTemperatureConditionLabel(
                      generatedResult.temperatureStatus
                    )}
                  </span>
                </div>

                <div className="col-span-2 rounded-xl border border-slate-200 p-4 sm:col-span-1">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Source
                  </p>

                  <p className="mt-2 text-sm font-bold text-slate-900">
                    {generatedResult.reading.source}
                  </p>
                </div>

              </div>

              {/* ALERT RESULT */}

              {generatedResult.alert && (
                <div className="rounded-2xl border border-red-200 bg-red-50/50 p-5">

                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      size={19}
                      className="text-red-600"
                    />

                    <h3 className="text-sm font-bold text-red-900">
                      Temperature Alert Created
                    </h3>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-red-800">
                    {generatedResult.alert.message}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="text-xs text-red-700">
                      Deviation
                    </span>

                    <span className="text-sm font-bold text-red-700">
                      {generatedResult.alert.deviationCelsius.toFixed(2)}°C
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-xs text-red-700">
                      Alert Status
                    </span>

                    <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
                      {generatedResult.alert.status}
                    </span>
                  </div>

                </div>
              )}

              {/* EMERGENCY RESULT */}

              {generatedResult.emergency && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5">

                  <div className="flex items-center gap-2">
                    <AlertCircle
                      size={19}
                      className="text-amber-700"
                    />

                    <h3 className="text-sm font-bold text-amber-900">
                      Temperature Emergency
                    </h3>
                  </div>

                  <div className="mt-3 space-y-2">

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-amber-800">
                        Reason
                      </span>

                      <span className="text-xs font-semibold text-amber-900">
                        {generatedResult.emergency.reason}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-amber-800">
                        Status
                      </span>

                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                        {generatedResult.emergency.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-amber-800">
                        New Emergency
                      </span>

                      <span className="text-xs font-semibold text-amber-900">
                        {generatedResult.emergencyCreated
                          ? "Created"
                          : "Existing active emergency"}
                      </span>
                    </div>

                  </div>
                </div>
              )}

              {!generatedResult.alert &&
                !generatedResult.emergency && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-xs font-semibold text-emerald-800">
                      No temperature deviation detected. No alert or emergency was required.
                    </p>
                  </div>
                )}

              {/* READING ID */}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-700">
                  Reading Reference
                </p>

                <p className="mt-2 break-all font-mono text-xs text-slate-500">
                  {generatedResult.reading._id}
                </p>
              </div>

            </div>
          ) : (

            /* =====================================
               READING FORM
            ===================================== */

            <form
              id="temperature-reading-form"
              onSubmit={handleSubmit}
              className="space-y-6"
            >

              {/* SHIPMENT SELECTION */}

              <section>
                <div className="mb-4 flex items-center gap-2">
                  <Package
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Select shipment
                  </h3>
                </div>

                <label className={labelClass}>
                  Shipment

                  <select
                    required
                    value={shipmentId}
                    onChange={(event) =>
                      handleShipmentChange(event.target.value)
                    }
                    disabled={isLoadingShipments || isSubmitting}
                    className={fieldClass}
                  >
                    <option value="">
                      {isLoadingShipments
                        ? "Loading shipments..."
                        : "Select an eligible shipment"}
                    </option>

                    {eligibleShipments.map((shipment) => (
                      <option
                        key={shipment._id}
                        value={shipment._id}
                      >
                        {shipment.shipmentNumber} —{" "}
                        {shipment.customerName} (
                        {shipment.status})
                      </option>
                    ))}
                  </select>
                </label>

                {!isLoadingShipments &&
                  !isShipmentError &&
                  eligibleShipments.length === 0 && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <p className="text-xs font-semibold text-amber-900">
                        No eligible shipments found
                      </p>

                      <p className="mt-1 text-xs leading-5 text-amber-800">
                        A temperature reading requires a non-closed
                        shipment with at least one currently allocated truck.
                      </p>
                    </div>
                  )}
              </section>

              {/* SELECTED SHIPMENT INFO */}

              {selectedShipment && (
                <section className="rounded-2xl border border-slate-200 p-5">

                  <div className="flex items-center gap-2">
                    <Snowflake
                      size={18}
                      className="text-cyan-700"
                    />

                    <h3 className="text-sm font-bold text-slate-900">
                      Shipment Requirements
                    </h3>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4">

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Shipment Number
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {selectedShipment.shipmentNumber}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Cargo Type
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {selectedShipment.cargoType}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Required Temperature
                      </p>

                      <p className="mt-1 text-sm font-bold text-cyan-700">
                        {formatTemperatureRange(
                          selectedShipment.requiredTemperatureRange.minCelsius,
                          selectedShipment.requiredTemperatureRange.maxCelsius
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        Shipment Status
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-900">
                        {selectedShipment.status}
                      </p>
                    </div>

                  </div>

                </section>
              )}

              {/* TRUCK SELECTION */}

              <section>
                <div className="mb-4 flex items-center gap-2">
                  <Truck
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Select allocated truck
                  </h3>
                </div>

                <label className={labelClass}>
                  Truck

                  <select
                    required
                    value={truckId}
                    onChange={(event) => {
                      setTruckId(event.target.value);
                      setSubmissionError("");
                      setGeneratedResult(null);
                    }}
                    disabled={!selectedShipment || isSubmitting}
                    className={fieldClass}
                  >
                    <option value="">
                      {!selectedShipment
                        ? "Select shipment first"
                        : allocatedTrucks.length === 0
                          ? "No allocated trucks"
                          : "Select allocated truck"}
                    </option>

                    {allocatedTrucks.map((allocation) => (
                      <option
                        key={allocation.truckId}
                        value={allocation.truckId}
                      >
                        {allocation.truckNumber} —{" "}
                        {allocation.palletCount} pallets allocated
                      </option>
                    ))}
                  </select>
                </label>

                {selectedAllocation && (
                  <div className="mt-3 rounded-xl border border-cyan-100 bg-cyan-50/60 p-4">
                    <div className="flex items-center justify-between gap-3">

                      <div>
                        <p className="text-xs font-semibold text-cyan-900">
                          Selected Truck
                        </p>

                        <p className="mt-1 text-sm font-bold text-cyan-800">
                          {selectedAllocation.truckNumber}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-[10px] text-cyan-700">
                          Allocated Pallets
                        </p>

                        <p className="mt-1 text-lg font-bold text-cyan-900">
                          {selectedAllocation.palletCount}
                        </p>
                      </div>

                    </div>
                  </div>
                )}

              </section>

              {/* TEMPERATURE INPUT */}

              <section>
                <div className="mb-4 flex items-center gap-2">
                  <Thermometer
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Temperature Reading
                  </h3>
                </div>

                <label className={labelClass}>
                  Actual Temperature (°C)

                  <input
                    required
                    type="number"
                    step="any"
                    value={temperatureInput}
                    onChange={(event) => {
                      setTemperatureInput(event.target.value);
                      setSubmissionError("");
                      setGeneratedResult(null);
                    }}
                    disabled={!selectedShipment || isSubmitting}
                    placeholder="Enter temperature, e.g. -20"
                    className={fieldClass}
                  />
                </label>

                {/* Temperature Preview */}

                {temperaturePreview && (
                  <div
                    className={`mt-3 rounded-xl border p-4 ${
                      previewCondition === "NORMAL"
                        ? "border-emerald-200 bg-emerald-50"
                        : "border-red-200 bg-red-50"
                    }`}
                  >

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-slate-700">
                          Temperature Preview
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatTemperature(parsedTemperature!)}
                          {" / "}
                          {formatTemperatureRange(
                            minAllowedCelsius!,
                            maxAllowedCelsius!
                          )}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${getTemperatureConditionStyle(
                          previewCondition!
                        )}`}
                      >
                        {getTemperatureConditionLabel(
                          previewCondition!
                        )}
                      </span>
                    </div>

                    {temperaturePreview.deviation > 0 && (
                      <p className="mt-3 text-xs font-semibold text-red-700">
                        Deviation: {temperaturePreview.deviation.toFixed(2)}°C
                      </p>
                    )}

                  </div>
                )}
              </section>

              {/* READING SOURCE */}

              <section>
                <div className="mb-4 flex items-center gap-2">
                  <Activity
                    size={18}
                    className="text-cyan-700"
                  />

                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Reading Source
                  </h3>
                </div>

                <label className={labelClass}>
                  Source

                  <select
                    value={source}
                    onChange={(event) => {
                      setSource(
                        event.target.value as TemperatureReadingSource
                      );
                      setSubmissionError("");
                    }}
                    disabled={isSubmitting}
                    className={fieldClass}
                  >
                    <option value="SIMULATED">
                      Simulated
                    </option>

                    <option value="MANUAL">
                      Manual
                    </option>

                    <option value="SENSOR">
                      Physical Sensor
                    </option>
                  </select>
                </label>

                {source === "SENSOR" && (
                  <label className={`${labelClass} mt-4 block`}>
                    Sensor ID

                    <input
                      required
                      minLength={2}
                      maxLength={100}
                      value={sensorId}
                      onChange={(event) =>
                        setSensorId(event.target.value)
                      }
                      disabled={isSubmitting}
                      placeholder="Enter sensor identifier"
                      className={fieldClass}
                    />
                  </label>
                )}

                <p className="mt-2 text-[10px] leading-5 text-slate-400">
                  Simulated and manual readings are supported without
                  a connected physical IoT device. Selecting Physical
                  Sensor records the supplied sensor identifier; it
                  does not connect to a physical sensor.
                </p>
              </section>

              {/* AUTOMATIC PROCESSING INFO */}

              <div className="rounded-xl border border-cyan-100 bg-cyan-50/60 p-4">
                <div className="flex items-center gap-2">
                  <Sparkles
                    size={17}
                    className="text-cyan-700"
                  />

                  <p className="text-xs font-bold text-cyan-900">
                    Automatic Temperature Processing
                  </p>
                </div>

                <p className="mt-2 text-xs leading-5 text-cyan-800">
                  The backend evaluates the reading against the
                  shipment temperature range. If a deviation is
                  detected, it automatically creates a temperature
                  alert and processes an eligible emergency.
                </p>
              </div>

            </form>
          )}
        </div>

        {/* =====================================
            FOOTER
        ===================================== */}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-5 sm:flex-row sm:justify-end">

          {generatedResult ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Close
              </button>

              <button
                type="button"
                onClick={handleCreateAnother}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-6 py-3 text-xs font-bold text-white transition hover:bg-cyan-800"
              >
                <PlusIcon />
                Record Another Reading
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                form="temperature-reading-form"
                disabled={
                  isSubmitting ||
                  isLoadingShipments ||
                  !selectedShipment ||
                  !selectedAllocation ||
                  !isValidTemperature ||
                  (source === "SENSOR" && sensorId.trim().length < 2)
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-cyan-900/10 transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle
                      size={16}
                      className="animate-spin"
                    />
                    Recording...
                  </>
                ) : (
                  <>
                    <Thermometer size={16} />
                    Record Temperature
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </>
          )}

        </div>

      </div>
    </div>
  );
}

// =========================================
// SMALL ICON COMPONENTS
// =========================================

function PlusIcon() {
  return <Sparkles size={15} />;
}
</CodeBlock>

### Modal-এর Workflow

<box border radius="lg" padding={3} gap={2}>
  **1. Shipment Select**
  <text color="secondary" size="xs">শুধু eligible shipment দেখাবে।</text>
  <divider color="subtle"/>
  **2. Allocated Truck Select**
  <text color="secondary" size="xs">Selected shipment-এর allocation থেকে Truck আসবে।</text>
  <divider color="subtle"/>
  **3. Temperature Input**
  <text color="secondary" size="xs">Range অনুযায়ী live preview দেখাবে।</text>
  <divider color="subtle"/>
  **4. Record Temperature**
  <text color="secondary" size="xs">Backend automatic reading, alert ও emergency processing করবে।</text>
</box>

**এখন শুধু এই ফাইলটি তৈরি করে `done` বলো।** এরপর `TemperaturePage.tsx`-এ Modal-এর button connect করব।

একটি নোট: Modal-এ Temperature condition শুধু preview। চূড়ান্ত সিদ্ধান্ত সবসময় Backend-এর।

<!-- Original message ID: 7c7d93ba-b933-40b5-9dcd-de03009aaac2 -->

### 138. User prompt / input — 2026-12-21 12:59:06 BDT

done

<!-- Original message ID: 0d0a1e2d-2dec-4d25-8fb6-0db0804314a6 -->

### 139. ChatGPT response — 2026-12-21 12:59:14 BDT

ভালো। এবার `CreateTemperatureReadingModal`-কে Dashboard-এর সঙ্গে connect করব।

এখন Temperature Dashboard-এর Header-এ দুটি পাশাপাশি button থাকবে:

- Refresh
- Record Temperature

Record Temperature ক্লিক করলে নতুন Modal খুলবে। Reading সফল হলে API cache automatically refresh হবে।

## Step 27: Update TemperaturePage.tsx

ফাইল:

`apps/web/src/pages/TemperaturePage.tsx`

আগের সম্পূর্ণ code replace করে নিচের code বসাও।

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
