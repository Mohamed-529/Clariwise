"use client";

import React, { memo, useMemo } from "react";
import type { BriefItem, ConflictItem } from "@/lib/types";

interface Props {
  originalText: string;
  items: BriefItem[];
  conflicts: ConflictItem[];
  selectedItemId: string | null;
  selectedConflictId: string | null;
  onSelectItem: (id: string) => void;
}

interface HighlightSpan {
  start: number;
  end: number;
  status: BriefItem["status"] | "conflict";
  id: string;
  active: boolean;
}

export const HighlightedSource = memo(function HighlightedSource({
  originalText,
  items,
  conflicts,
  selectedItemId,
  selectedConflictId,
  onSelectItem,
}: Props) {
  const { spans, activeSpans } = useMemo(() => {
    const raw: HighlightSpan[] = [];

    if (selectedConflictId) {
      const c = conflicts.find((x) => x.id === selectedConflictId);
      if (c) {
        if (c.spanAStart !== null && c.spanAEnd !== null) {
          raw.push({ start: c.spanAStart, end: c.spanAEnd, status: "conflict", id: c.id, active: true });
        }
        if (c.spanBStart !== null && c.spanBEnd !== null) {
          raw.push({ start: c.spanBStart, end: c.spanBEnd, status: "conflict", id: c.id, active: true });
        }
      }
    } else if (selectedItemId) {
      const item = items.find((x) => x.id === selectedItemId);
      if (item && item.spanStart !== null && item.spanEnd !== null) {
        raw.push({
          start: item.spanStart,
          end: item.spanEnd,
          status: item.status,
          id: item.id,
          active: true,
        });
      }
    } else {
      const candidates = items
        .filter((i) => i.spanStart !== null && i.spanEnd !== null)
        .toSorted((a, b) => (a.spanStart ?? 0) - (b.spanStart ?? 0));
      let cursor = 0;
      for (const item of candidates) {
        const s = item.spanStart!;
        const e = item.spanEnd!;
        if (s >= cursor && e > s) {
          raw.push({ start: s, end: e, status: item.status, id: item.id, active: false });
          cursor = e;
        }
      }
    }

    const sorted = raw.toSorted((a, b) => a.start - b.start);
    return { spans: sorted, activeSpans: sorted.filter((s) => s.active) };
  }, [items, conflicts, selectedItemId, selectedConflictId]);

  const segments: React.ReactNode[] = [];
  let pos = 0;

  for (const sp of spans) {
    if (sp.start > pos) {
      segments.push(<span key={`txt-${pos}`}>{originalText.slice(pos, sp.start)}</span>);
    }
    const colorMap: Record<HighlightSpan["status"], string> = {
      confirmed: sp.active
        ? "bg-[#BFE6DE] text-[#083B34] underline decoration-[#0B6B5F] decoration-2 underline-offset-4"
        : "bg-[#E2F3EF] text-[#0E4A42] hover:bg-[#CBEAE3]",
      unclear: sp.active
        ? "bg-[#FBE2A8] text-[#5C3400] underline decoration-[#9A5B00] decoration-2 underline-offset-4"
        : "bg-[#FDF1D3] text-[#6B3F00] hover:bg-[#FBE2A8]",
      excluded: sp.active
        ? "bg-[#FAD4D9] text-[#6E121D] line-through decoration-[#B42334] decoration-2"
        : "bg-[#FDE8EB] text-[#7D1824] line-through hover:bg-[#FAD4D9]",
      future: sp.active
        ? "bg-[#CDE3F5] text-[#113A5C] underline decoration-[#1D5D8F] decoration-2 underline-offset-4"
        : "bg-[#E6F1FA] text-[#174A73] hover:bg-[#CDE3F5]",
      missing: "bg-[#E9ECE8] text-[#14191F]",
      conflict: "bg-[#FAD4D9] text-[#6E121D] underline decoration-[#B42334] decoration-2 underline-offset-4 font-medium",
    };

    segments.push(
      <mark
        key={`sp-${sp.start}-${sp.end}`}
        onClick={() => sp.status !== "conflict" && onSelectItem(sp.id)}
        title={`Verified source range ${sp.start}–${sp.end}`}
        className={`cursor-pointer rounded-xs px-1 py-0.5 transition-colors ${colorMap[sp.status]}`}
      >
        {originalText.slice(sp.start, sp.end)}
      </mark>
    );
    pos = sp.end;
  }

  if (pos < originalText.length) {
    segments.push(<span key="txt-end">{originalText.slice(pos)}</span>);
  }

  return (
    <section aria-label="Original client message" className="bg-white">
      <div className="flex items-baseline justify-between gap-2 border-b border-[#DCE0DB] pb-3">
        <h2 className="font-serif text-lg font-medium text-[#14191F]">
          Original client wording
        </h2>
        <span className="tabular-nums text-xs text-[#55606E]">
          {activeSpans.length > 0
            ? `Characters ${activeSpans.map((s) => `${s.start}–${s.end}`).join(", ")}`
            : `${originalText.length} characters`}
        </span>
      </div>

      <blockquote className="mt-4 border-l-2 border-[#14191F] pl-4 font-serif text-[17px] leading-[1.7] text-[#14191F]">
        <p className="whitespace-pre-wrap">{segments}</p>
      </blockquote>

      <p className="mt-4 text-xs leading-relaxed text-[#55606E]">
        {activeSpans.length > 0
          ? "Showing the exact phrase backing the selected item."
          : "Select any requirement or conflict on the right to verify its exact phrase here."}
      </p>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[#ECEFE9] pt-3 text-xs text-[#55606E]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#0B6B5F]" /> Confirmed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#9A5B00]" /> Unclear
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#B42334]" /> Excluded or conflict
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#1D5D8F]" /> Future
        </span>
      </div>
    </section>
  );
});
