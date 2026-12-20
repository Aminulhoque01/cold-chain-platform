
import type { LucideIcon } from "lucide-react";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  Route,
  ShieldCheck,
  Snowflake,
  Thermometer,
  Truck,
  Workflow,
  Zap,
} from "lucide-react";

import { Link } from "react-router";

interface Metric {
  label: string;
  value: string;
  caption: string;
  icon: LucideIcon;
  iconClass: string;
  iconBg: string;
}

const metrics: Metric[] = [
  {
    label: "Total Shipments",
    value: "—",
    caption: "Waiting for live data",
    icon: Package,
    iconClass: "text-blue-600",
    iconBg: "bg-blue-50",
  },
  {
    label: "Available Trucks",
    value: "—",
    caption: "Waiting for live data",
    icon: Truck,
    iconClass: "text-cyan-700",
    iconBg: "bg-cyan-50",
  },
  {
    label: "Active Emergencies",
    value: "—",
    caption: "Waiting for live data",
    icon: AlertTriangle,
    iconClass: "text-amber-600",
    iconBg: "bg-amber-50",
  },
  {
    label: "Rescue Operations",
    value: "—",
    caption: "Waiting for live data",
    icon: Route,
    iconClass: "text-violet-600",
    iconBg: "bg-violet-50",
  },
];

const quickActions = [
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

function MetricCard({ metric }: { metric: Metric }) {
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
        <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />

        <span className="text-[10px] font-medium text-slate-400">
          {metric.caption}
        </span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-[1450px] space-y-8">
      {/* Page introduction */}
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

        <div className="flex items-center gap-2 self-start rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 sm:self-auto">
          <Clock3 size={15} className="text-amber-600" />

          <span className="text-[11px] font-semibold text-amber-700">
            Live data connection pending
          </span>
        </div>
      </section>

      {/* Hero */}
      <section className="relative isolate overflow-hidden rounded-[26px] bg-[#101e32] shadow-xl shadow-slate-900/10">
        {/* Decorative background */}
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
                      Pallet allocation
                    </span>
                  </div>

                  <Boxes size={16} className="text-slate-500" />
                </div>

                <div className="mt-3 flex items-center gap-2">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div
                      key={index}
                      className={`h-2.5 flex-1 rounded-full ${
                        index < 5
                          ? "bg-cyan-400"
                          : "bg-slate-700"
                      }`}
                    />
                  ))}
                </div>

                <p className="mt-2 text-[10px] text-slate-400">
                  Illustrative capacity visualization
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

      {/* Metrics */}
      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Operational metrics
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Key indicators across your cold-chain operations.
            </p>
          </div>

          <span className="hidden text-[10px] font-medium text-slate-400 sm:block">
            Awaiting backend data
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((metric) => (
            <MetricCard key={metric.label} metric={metric} />
          ))}
        </div>
      </section>

      {/* Main content grid */}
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
          </div>
        </div>
      </section>

      {/* Quick access */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-bold text-slate-900">
            Quick access
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Jump directly into an operational workspace.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

      {/* Integration notice */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
            <Zap size={19} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Live dashboard integration
            </h3>

            <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
              The visual dashboard is ready. Operational metrics,
              shipment activity and fleet statistics will appear
              after connecting the backend endpoints.
            </p>
          </div>
        </div>

        <div className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-slate-100 px-3 py-2 text-[10px] font-semibold text-slate-600 sm:self-center">
          <CheckCircle2 size={14} />
          UI foundation ready
        </div>
      </section>
    </div>
  );
}