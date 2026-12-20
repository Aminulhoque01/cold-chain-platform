
import type { LucideIcon } from "lucide-react";

interface ModulePlaceholderProps {
  title: string;
  description: string;
  icon: LucideIcon;
}

export default function ModulePlaceholder({
  title,
  description,
  icon: Icon,
}: ModulePlaceholderProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700">
        <Icon size={27} />
      </div>

      <h1 className="mt-6 text-2xl font-bold text-slate-900">
        {title}
      </h1>

      <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
        {description}
      </p>

      <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5">
        <p className="text-sm font-medium text-slate-700">
          Module structure initialized
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Functional components and RTK Query endpoints
          will be implemented in this module.
        </p>
      </div>
    </section>
  );
}
