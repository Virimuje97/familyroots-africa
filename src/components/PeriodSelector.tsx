"use client";

import { PeriodPreset } from "@/lib/period";

const PRESETS: { key: PeriodPreset; label: string }[] = [
  { key: "this-month", label: "This month" },
  { key: "last-month", label: "Last month" },
  { key: "this-year", label: "This year" },
  { key: "last-year", label: "Last year" },
  { key: "all-time", label: "All time" },
  { key: "custom", label: "Custom range" },
];

interface Props {
  preset: PeriodPreset;
  onPresetChange: (p: PeriodPreset) => void;
  customStart: string;
  customEnd: string;
  onCustomStartChange: (v: string) => void;
  onCustomEndChange: (v: string) => void;
}

export function PeriodSelector({ preset, onPresetChange, customStart, customEnd, onCustomStartChange, onCustomEndChange }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {PRESETS.map((p) => (
        <button
          key={p.key}
          onClick={() => onPresetChange(p.key)}
          className={`rounded-full border px-3 py-1 text-[12.5px] ${
            preset === p.key ? "border-ink bg-ink text-white" : "border-line text-muted"
          }`}
        >
          {p.label}
        </button>
      ))}
      {preset === "custom" && (
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            className="rounded-md border border-line px-2 py-1 text-[12.5px]"
            value={customStart}
            onChange={(e) => onCustomStartChange(e.target.value)}
          />
          <span className="text-[12px] text-muted">to</span>
          <input
            type="date"
            className="rounded-md border border-line px-2 py-1 text-[12.5px]"
            value={customEnd}
            onChange={(e) => onCustomEndChange(e.target.value)}
          />
        </div>
      )}
    </div>
  );
}
