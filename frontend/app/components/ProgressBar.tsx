"use client";

type Props = {
  value: number;
};

export default function ProgressBar({ value }: Props) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
      <div
        className="h-full rounded-full bg-gradient-to-r from-biotech-400 via-cyan-300 to-emerald-300 transition-all"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
