"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface MonthlyCollectionCardProps {
  month: string;
  totalBilled: number;
  totalCollected: number;
  totalPending: number;
  clearanceRate: number;
  totalStudents: number;
  paidStudentsCount: number;
  pendingStudentsCount: number;
}

function formatMonthLabel(monthStr: string) {
  try {
    const [y, m] = monthStr.split("-").map(Number);
    const date = new Date(y, m - 1, 1);
    return date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  } catch {
    return monthStr;
  }
}

export function MonthlyCollectionCard({
  month,
  totalBilled,
  totalCollected,
  totalPending,
  clearanceRate,
  totalStudents,
  paidStudentsCount,
  pendingStudentsCount,
}: MonthlyCollectionCardProps) {
  const clampedRate = Math.max(0, Math.min(100, clearanceRate));
  // Semicircle radius 84 -> arc length pi * 84 ≈ 263.89
  const arcLength = Math.PI * 84;
  const filledLength = (clampedRate / 100) * arcLength;

  return (
    <section className="bg-surface border border-black/[0.07] dark:border-white/[0.08] rounded-[20px] overflow-hidden flex flex-col justify-between h-full">
      <div className="px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5 min-w-0">
          <h2 className="text-base font-heading font-light text-ink truncate">
            Fee Progress
          </h2>
          <span className="hidden sm:inline text-xs text-muted shrink-0">
            {formatMonthLabel(month)}
          </span>
        </div>

        <Link
          href="/fees"
          className="text-xs font-medium text-[#157046] dark:text-[#63D699] hover:underline inline-flex items-center gap-1 shrink-0 group"
        >
          <span>Full ledger</span>
          <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* Half-Donut Emerald Progress Gauge (Donezo style) */}
      <div className="px-5 pt-5 pb-3 flex flex-col items-center">
        <div className="relative w-full max-w-[230px] flex flex-col items-center">
          <svg
            viewBox="0 0 210 120"
            className="w-full h-auto overflow-visible"
            aria-label={`${clampedRate}% fees cleared`}
          >
            <defs>
              <pattern
                id="gaugePendingHatch"
                width="8"
                height="8"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <rect width="8" height="8" fill="transparent" />
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="8"
                  stroke="#94A39A"
                  strokeOpacity="0.45"
                  strokeWidth="3"
                />
              </pattern>
              <linearGradient id="gaugeEmerald" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#26A368" />
                <stop offset="100%" stopColor="#0E4E31" />
              </linearGradient>
            </defs>

            {/* Full hatched track */}
            <path
              d="M 21 104 A 84 84 0 0 1 189 104"
              fill="none"
              stroke="url(#gaugePendingHatch)"
              strokeWidth="22"
              strokeLinecap="round"
            />

            {/* Collected emerald progress */}
            {clampedRate > 0 && (
              <path
                d="M 21 104 A 84 84 0 0 1 189 104"
                fill="none"
                stroke="url(#gaugeEmerald)"
                strokeWidth="22"
                strokeLinecap="round"
                strokeDasharray={`${filledLength} ${arcLength}`}
              />
            )}
          </svg>

          <div className="-mt-12 text-center">
            <div className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-ink tabular-nums">
              {clampedRate}%
            </div>
            <div className="text-xs font-medium text-[#157046] dark:text-[#63D699] mt-0.5">
              Fees Cleared
            </div>
          </div>
        </div>

        {/* Legend pills matching Donezo gauge footer */}
        <div className="flex items-center justify-center gap-4 flex-wrap text-xs text-muted mt-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#157046] dark:bg-[#26A368]" />
            <span>Collected</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0E4E31] dark:bg-[#63D699]" />
            <span>Target ₹{totalBilled.toLocaleString("en-IN")}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full hatch-pattern border border-black/15 dark:border-white/15" />
            <span>Pending</span>
          </span>
        </div>
      </div>

      {/* Bottom financial split */}
      <div className="grid grid-cols-2 divide-x divide-black/[0.06] dark:divide-white/[0.07] border-t border-black/[0.06] dark:border-white/[0.07] mt-auto">
        <div className="px-5 py-3.5">
          <div className="text-[11px] font-medium text-muted">Collected</div>
          <div className="font-heading text-lg font-bold tracking-tight text-[#157046] dark:text-[#63D699] mt-0.5 tabular-nums truncate">
            ₹{totalCollected.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-faint tabular-nums">
            {paidStudentsCount} of {totalStudents} cleared
          </div>
        </div>

        <div className="px-5 py-3.5">
          <div className="text-[11px] font-medium text-muted">Pending</div>
          <div className="font-heading text-lg font-bold tracking-tight text-ink mt-0.5 tabular-nums truncate">
            ₹{totalPending.toLocaleString("en-IN")}
          </div>
          <div className="text-[11px] text-faint tabular-nums">
            {pendingStudentsCount} students due
          </div>
        </div>
      </div>
    </section>
  );
}
