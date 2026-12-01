"use client";

import React, { useState, useEffect } from "react";
import { Pause, Play, Square } from "lucide-react";

function formatClock(totalSeconds: number) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs]
    .map((val) => String(val).padStart(2, "0"))
    .join(":");
}

export function ClassTimerCard() {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning]);

  const handleReset = () => {
    setIsRunning(false);
    setSeconds(0);
  };

  return (
    <section className="forest-wave-card rounded-[20px] p-5 text-white relative overflow-hidden border border-[#1E5C3E]/60 flex flex-col justify-between h-full min-h-[250px]">
      {/* Organic emerald wave layers */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 260"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
        preserveAspectRatio="none"
      >
        <path
          d="M-20,175 C55,95 145,215 245,115 C285,75 315,85 340,60 L340,280 L-20,280 Z"
          fill="#155D3B"
        />
        <path
          d="M-20,210 C75,145 170,235 270,155 C305,128 325,135 340,120 L340,280 L-20,280 Z"
          fill="#1F7E50"
          opacity="0.5"
        />
        <path
          d="M-20,145 C80,60 185,180 340,85"
          fill="none"
          stroke="#48C988"
          strokeWidth="1.2"
          strokeOpacity="0.3"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="text-sm font-heading font-semibold text-white/95">
          Class Timer
        </span>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
            isRunning
              ? "bg-[#198250]/40 border-[#4AD28E]/40 text-[#9CF2C4]"
              : "bg-white/10 border-white/15 text-white/75"
          }`}
        >
          {isRunning ? "Live" : seconds > 0 ? "Paused" : "Ready"}
        </span>
      </div>

      <div className="relative z-10 my-4 text-center">
        <div className="font-mono text-4xl sm:text-[38px] font-bold tracking-wider tabular-nums text-white drop-shadow-sm">
          {formatClock(seconds)}
        </div>
        <p className="text-[11px] text-emerald-100/70 mt-1">
          Track lecture duration or test sessions
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-center gap-3.5 pt-1">
        <button
          type="button"
          onClick={() => setIsRunning((prev) => !prev)}
          className="w-11 h-11 rounded-full bg-white text-[#0D291C] hover:bg-emerald-50 flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
          title={isRunning ? "Pause timer" : "Start timer"}
          aria-label={isRunning ? "Pause timer" : "Start timer"}
        >
          {isRunning ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="w-11 h-11 rounded-full bg-[#DC3545] hover:bg-[#C82333] text-white flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
          title="Stop & reset timer"
          aria-label="Stop & reset timer"
        >
          <Square className="w-3.5 h-3.5 fill-current" />
        </button>
      </div>
    </section>
  );
}
