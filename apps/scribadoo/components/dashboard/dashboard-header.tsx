"use client";

import React, { useState, useEffect } from "react";
import { Plus, Megaphone, CheckSquare } from "lucide-react";

interface DashboardHeaderProps {
  teacherName: string;
  todayFormatted: string;
  onOpenQuickRollCall: () => void;
  onOpenBroadcastNotice: () => void;
  onOpenQuickCollect: () => void;
}

export function DashboardHeader({
  teacherName,
  todayFormatted,
  onOpenQuickRollCall,
  onOpenBroadcastNotice,
  onOpenQuickCollect,
}: DashboardHeaderProps) {
  const [greeting, setGreeting] = useState("Welcome back");

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  const firstName = teacherName.split(" ")[0] || "Teacher";

  return (
    <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#157046] dark:text-[#63D699]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#157046] dark:bg-[#63D699]" />
            {todayFormatted}
          </span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-light tracking-tight text-ink">
          Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-muted">
          {greeting}, {firstName}. Plan classes, track roll calls, and manage fees with ease.
        </p>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap shrink-0">
        <button
          onClick={onOpenQuickCollect}
          className="h-10 px-4 rounded-full emerald-hero-card hover:opacity-95 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm shadow-[#157046]/20 transition-all active:scale-[0.98] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Quick Collect</span>
        </button>

        <button
          onClick={onOpenQuickRollCall}
          className="h-10 px-4 rounded-full bg-surface border border-black/[0.09] dark:border-white/[0.12] hover:bg-subtle text-ink text-xs font-medium flex items-center justify-center gap-1.5 transition-colors active:scale-[0.98] cursor-pointer"
        >
          <CheckSquare className="w-3.5 h-3.5 text-[#157046] dark:text-[#63D699]" />
          <span>Roll Call</span>
        </button>

        <button
          onClick={onOpenBroadcastNotice}
          className="h-10 px-4 rounded-full bg-surface border border-black/[0.09] dark:border-white/[0.12] hover:bg-subtle text-ink text-xs font-medium flex items-center justify-center gap-1.5 transition-colors active:scale-[0.98] cursor-pointer"
        >
          <Megaphone className="w-3.5 h-3.5 text-[#157046] dark:text-[#63D699]" />
          <span>Broadcast</span>
        </button>
      </div>
    </div>
  );
}
