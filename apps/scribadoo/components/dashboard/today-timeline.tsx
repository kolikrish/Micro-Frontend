"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, ArrowRight, BookOpen, Plus } from "lucide-react";
import type { TodayBatchSchedule } from "@repo/local-db";
import { formatTime12 } from "@/lib/utils";

interface TodayTimelineProps {
  todayBatches: TodayBatchSchedule[];
  onMarkAllPresent: (batchId: string) => Promise<void>;
}

const DOT_PALETTES = [
  "bg-[#E6F5EC] dark:bg-[#143624] text-[#157046] dark:text-[#63D699]",
  "bg-[#E8F1FD] dark:bg-[#16273B] text-[#2563EB] dark:text-[#60A5FA]",
  "bg-[#FEF5E6] dark:bg-[#2F2411] text-[#D97706] dark:text-[#FBBF24]",
  "bg-[#F3E8FF] dark:bg-[#2A193D] text-[#7C3AED] dark:text-[#C084FC]",
];

export function TodayTimeline({
  todayBatches,
  onMarkAllPresent,
}: TodayTimelineProps) {
  const [loadingBatchId, setLoadingBatchId] = useState<string | null>(null);

  const handle1TapPresent = async (batchId: string) => {
    try {
      setLoadingBatchId(batchId);
      await onMarkAllPresent(batchId);
    } finally {
      setLoadingBatchId(null);
    }
  };

  return (
    <section className="bg-surface border border-black/[0.07] dark:border-white/[0.08] rounded-[20px] overflow-hidden flex flex-col h-full">
      <div className="px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2 min-w-0">
          <h2 className="text-base font-heading font-light text-ink truncate">
            Today&apos;s Batches
          </h2>
          <span className="text-xs text-muted tabular-nums shrink-0">
            ({todayBatches.length})
          </span>
        </div>

        <Link
          href="/batches"
          className="h-7 px-3 rounded-full border border-black/[0.09] dark:border-white/[0.12] hover:bg-subtle text-xs font-medium text-ink inline-flex items-center gap-1 transition-colors shrink-0"
        >
          <Plus className="w-3 h-3" />
          <span>Manage</span>
        </Link>
      </div>

      {todayBatches.length === 0 ? (
        <div className="px-5 py-10 text-center flex-1 flex flex-col items-center justify-center gap-2">
          <p className="text-xs font-medium text-muted">
            No batches scheduled for today.
          </p>
          <Link
            href="/attendance"
            className="text-xs font-semibold text-[#157046] dark:text-[#63D699] hover:underline inline-flex items-center gap-1"
          >
            <span>Open roll call register</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06] flex-1 overflow-y-auto max-h-[290px]">
          {todayBatches.map((batch, idx) => {
            const isLoading = loadingBatchId === batch.id;
            const iconStyle = DOT_PALETTES[idx % DOT_PALETTES.length];

            return (
              <Link
                key={batch.id}
                href={`/attendance?batchId=${batch.id}`}
                className="px-5 py-3 hover:bg-subtle/60 flex items-center justify-between gap-3 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconStyle}`}
                  >
                    <BookOpen className="w-4 h-4" />
                  </div>

                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ink group-hover:text-[#157046] dark:group-hover:text-[#63D699] truncate transition-colors">
                      {batch.name}
                    </div>
                    <div className="text-[11px] text-muted truncate tabular-nums">
                      {batch.startTime ? formatTime12(batch.startTime) : "Flexible"}
                      {batch.subject ? ` · ${batch.subject}` : ""}
                    </div>
                  </div>
                </div>

                <div className="flex items-center shrink-0">
                  {batch.isRecordedToday ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F5EC] dark:bg-[#143624] text-[#146C43] dark:text-[#63D699] text-[11px] font-semibold tabular-nums">
                      <Check className="w-3 h-3" />
                      <span>
                        {batch.attendanceStats
                          ? `${batch.attendanceStats.present}P`
                          : "Done"}
                      </span>
                    </span>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handle1TapPresent(batch.id);
                      }}
                      disabled={isLoading}
                      className="h-7 px-3 rounded-full bg-[#157046] hover:bg-[#105A37] dark:bg-[#28A76B] dark:hover:bg-[#208A58] text-white text-[11px] font-semibold transition-colors active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                      title="Mark all active students as present for today"
                    >
                      {isLoading ? "Saving..." : "Mark all"}
                    </button>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
