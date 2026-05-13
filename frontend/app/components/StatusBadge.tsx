"use client";

type Props = {
  status: string;
};

const statusClasses: Record<string, string> = {
  submitted: "bg-sky-400/15 text-sky-300 ring-sky-300/20",
  qc: "bg-violet-400/15 text-violet-300 ring-violet-300/20",
  library_prep: "bg-amber-400/15 text-amber-200 ring-amber-300/20",
  sequencing: "bg-cyan-400/15 text-cyan-200 ring-cyan-300/20",
  analysis: "bg-emerald-400/15 text-emerald-200 ring-emerald-300/20",
  delivered: "bg-lime-400/15 text-lime-200 ring-lime-300/20",
  pending: "bg-slate-400/15 text-slate-300 ring-slate-300/20",
  processing: "bg-amber-400/15 text-amber-200 ring-amber-300/20",
  completed: "bg-emerald-400/15 text-emerald-200 ring-emerald-300/20",
  admin: "bg-rose-400/15 text-rose-200 ring-rose-300/20",
  PI: "bg-fuchsia-400/15 text-fuchsia-200 ring-fuchsia-300/20",
  member: "bg-cyan-400/15 text-cyan-200 ring-cyan-300/20"
};

export default function StatusBadge({ status }: Props) {
  const className = statusClasses[status] || "bg-white/10 text-white ring-white/10";
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ${className}`}>
      {status.replace("_", " ")}
    </span>
  );
}
