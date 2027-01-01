"use client";

import React, { memo, useMemo } from "react";
import type { BriefItem, RequirementStatus } from "@/lib/types";

interface ClarityProps {
  items: BriefItem[];
  activeFilter: RequirementStatus | "all";
  onSelectFilter: (status: RequirementStatus | "all") => void;
}

const SEGMENTS: Array<{
  key: RequirementStatus;
  label: string;
  barColor: string;
  dotColor: string;
}> = [
  { key: "confirmed", label: "Confirmed", barColor: "bg-[#0B6B5F]", dotColor: "bg-[#0B6B5F]" },
  { key: "unclear", label: "Unclear", barColor: "bg-[#C77D0A]", dotColor: "bg-[#C77D0A]" },
  { key: "missing", label: "Missing", barColor: "bg-[#8C96A3]", dotColor: "bg-[#8C96A3]" },
  { key: "excluded", label: "Excluded", barColor: "bg-[#B42334]", dotColor: "bg-[#B42334]" },
  { key: "future", label: "Future", barColor: "bg-[#1D5D8F]", dotColor: "bg-[#1D5D8F]" },
];

export const ScopeClarityBar = memo(function ScopeClarityBar({
  items,
  activeFilter,
  onSelectFilter,
}: ClarityProps) {
  const counts = useMemo(() => {
    const map: Record<RequirementStatus, number> = {
      confirmed: 0,
      unclear: 0,
      missing: 0,
      excluded: 0,
      future: 0,
    };
    for (const item of items) {
      map[item.status] += 1;
    }
    return SEGMENTS.map((seg) => ({ ...seg, count: map[seg.key] }));
  }, [items]);

  const total = Math.max(1, items.length);

  return (
    <div>
      {/* Purely visual composition bar — filtering is handled by >=44px accessible legend buttons below */}
      <div
        className="flex h-2 w-full overflow-hidden rounded-full bg-[#ECEFE9]"
        aria-hidden="true"
      >
        {counts.map((seg) =>
          seg.count > 0 ? (
            <div
              key={seg.key}
              style={{ width: `${(seg.count / total) * 100}%` }}
              className={`${seg.barColor} h-full transition-opacity ${
                activeFilter !== "all" && activeFilter !== seg.key ? "opacity-25" : "opacity-100"
              }`}
            />
          ) : null
        )}
      </div>

      <div
        className="mt-3 flex flex-wrap items-center gap-1.5"
        role="group"
        aria-label="Filter requirements by status"
      >
        <button
          type="button"
          aria-pressed={activeFilter === "all"}
          onClick={() => onSelectFilter("all")}
          className={`min-h-11 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
            activeFilter === "all"
              ? "bg-[#14191F] text-white"
              : "text-[#55606E] hover:bg-[#ECEFE9] hover:text-[#14191F]"
          }`}
        >
          All ({items.length})
        </button>
        {counts.map((seg) => {
          const isActive = activeFilter === seg.key;
          return (
            <button
              key={seg.key}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectFilter(isActive ? "all" : seg.key)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-[#14191F] text-white"
                  : "text-[#374151] hover:bg-[#ECEFE9] hover:text-[#14191F]"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${seg.dotColor}`} aria-hidden="true" />
              <span>{seg.label}</span>
              <span className={`tabular-nums ${isActive ? "text-slate-300" : "text-[#55606E]"}`}>
                {seg.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
});
