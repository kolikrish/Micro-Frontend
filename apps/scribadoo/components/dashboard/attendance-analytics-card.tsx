"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useTheme } from "next-themes";
import { BarChart2, LineChart as LineChartIcon } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import type { AttendanceDayPoint } from "@repo/local-db";

interface AttendanceAnalyticsCardProps {
  points: AttendanceDayPoint[];
  allBatches: Array<{ id: string; name: string }>;
}

type TimeRangeOption = "7d" | "14d" | "30d";
type ChartTypeOption = "bar" | "area";

const BAR_GREENS_LIGHT = ["#157046", "#2BA368", "#5EC792", "#0E4C2F"];
const BAR_GREENS_DARK = ["#229860", "#38BA7A", "#68D89E", "#156E44"];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomChartTooltip({ active, payload }: any) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  if (!data.hasSession) {
    return (
      <div className="px-3 py-2 rounded-xl border border-emerald-900/20 bg-[#0D291C] text-white text-xs pointer-events-none shadow-lg">
        <div className="font-semibold">{data.fullDate}</div>
        <div className="opacity-75 mt-0.5">No class scheduled or recorded</div>
      </div>
    );
  }

  return (
    <div className="p-3 rounded-xl border border-emerald-900/20 bg-[#0D291C] text-white text-xs pointer-events-none space-y-1 shadow-lg">
      <div className="flex items-center justify-between gap-4 font-semibold">
        <span>{data.fullDate}</span>
        <span className="tabular-nums px-2 py-0.5 rounded-full bg-[#198250] text-white">
          {data.rate}% turnout
        </span>
      </div>
      <div className="opacity-80">{data.batchName}</div>
      <div className="opacity-90 tabular-nums pt-1 border-t border-white/10 flex items-center gap-2">
        <span>{data.present} present</span>
        <span>·</span>
        <span>{data.absent} absent</span>
        {data.late > 0 && (
          <>
            <span>·</span>
            <span>{data.late} late</span>
          </>
        )}
      </div>
    </div>
  );
}

export function AttendanceAnalyticsCard({
  points,
  allBatches,
}: AttendanceAnalyticsCardProps) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [range, setRange] = useState<TimeRangeOption>("7d");
  const [chartType, setChartType] = useState<ChartTypeOption>("bar");
  const [selectedBatchId, setSelectedBatchId] = useState<string>("all");

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = resolvedTheme === "dark";

  const batchFilteredPoints = useMemo(() => {
    if (selectedBatchId === "all") return points;
    return points.filter((p) => p.batchId === selectedBatchId);
  }, [points, selectedBatchId]);

  const chartData = useMemo(() => {
    const dayCount = range === "7d" ? 7 : range === "14d" ? 14 : 30;
    const now = new Date();
    const result = [];

    for (let i = dayCount - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayNum = d.getDate();
      const weekdayLetter = d.toLocaleDateString("en-IN", { weekday: "narrow" });
      const monthShort = d.toLocaleDateString("en-IN", { month: "short" });
      const formattedDate = i === 0 ? "Today" : `${dayNum} ${monthShort}`;
      const shortTick = range === "7d" ? (i === 0 ? "Today" : weekdayLetter) : i === 0 ? "Today" : `${dayNum}`;
      const fullDate = d.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
      });

      const matching = batchFilteredPoints.filter((p) => p.date === dateStr);

      if (matching.length > 0) {
        const totalPresent = matching.reduce((sum, p) => sum + p.present, 0);
        const totalAbsent = matching.reduce((sum, p) => sum + p.absent, 0);
        const totalLate = matching.reduce((sum, p) => sum + p.late, 0);
        const totalHoliday = matching.reduce((sum, p) => sum + p.holiday, 0);
        const totalActive = totalPresent + totalAbsent + totalLate;
        const rate =
          totalActive > 0
            ? Math.round(((totalPresent + totalLate) / totalActive) * 100)
            : totalHoliday > 0
            ? 100
            : 0;

        const batchNames = Array.from(new Set(matching.map((p) => p.batchName))).join(
          ", "
        );

        result.push({
          date: dateStr,
          formattedDate,
          shortTick,
          fullDate,
          hasSession: true,
          present: totalPresent,
          absent: totalAbsent,
          late: totalLate,
          holiday: totalHoliday,
          total: totalActive,
          rate,
          barRate: Math.max(rate, 16),
          batchName: batchNames,
          isToday: i === 0,
        });
      } else {
        result.push({
          date: dateStr,
          formattedDate,
          shortTick,
          fullDate,
          hasSession: false,
          present: 0,
          absent: 0,
          late: 0,
          holiday: 0,
          total: 0,
          rate: null as number | null,
          barRate: 58,
          batchName: "",
          isToday: i === 0,
        });
      }
    }

    return result;
  }, [batchFilteredPoints, range]);

  const summary = useMemo(() => {
    const activeSessions = chartData.filter((d) => d.hasSession && d.total > 0);
    if (activeSessions.length === 0) {
      return { avgRate: 0, sessionCount: 0, peakPresent: 0 };
    }

    const totalRate = activeSessions.reduce((sum, d) => sum + (d.rate ?? 0), 0);
    const peak = Math.max(...activeSessions.map((d) => d.present + d.late));

    return {
      avgRate: Math.round(totalRate / activeSessions.length),
      sessionCount: activeSessions.length,
      peakPresent: peak,
    };
  }, [chartData]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderCustomTick = (props: any) => {
    const { x, y, payload } = props;
    const item = chartData[payload.index];
    if (!item) return null;
    const isToday = item.isToday;

    return (
      <g transform={`translate(${x},${y})`}>
        <text
          x={0}
          y={0}
          dy={14}
          textAnchor="middle"
          fontSize={11}
          fontWeight={isToday ? 700 : 500}
          fill={
            isToday
              ? isDark
                ? "#63D699"
                : "#157046"
              : isDark
              ? "#8EA296"
              : "#637369"
          }
        >
          {item.shortTick}
        </text>
      </g>
    );
  };

  return (
    <section className="bg-surface border border-black/[0.07] dark:border-white/[0.08] rounded-[20px] overflow-hidden flex flex-col justify-between h-full">
      <div className="px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.07] flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-base font-heading font-light text-ink">
            Attendance Analytics
          </h2>
          <span className="text-xs text-muted tabular-nums">
            {summary.sessionCount > 0 ? `${summary.avgRate}% avg` : "No logs"}
          </span>
        </div>

        <div className="flex items-center justify-between xl:justify-end gap-2 w-full xl:w-auto overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-1.5 min-w-0 flex-1 xl:flex-initial">
            <div className="flex items-center p-0.5 rounded-full bg-subtle border border-black/[0.06] dark:border-white/[0.08] shrink-0">
              <button
                onClick={() => setChartType("bar")}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  chartType === "bar"
                    ? "bg-[#157046] dark:bg-[#28A76B] text-white"
                    : "text-muted hover:text-ink"
                }`}
                title="Capsule Bar Chart"
              >
                <BarChart2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setChartType("area")}
                className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                  chartType === "area"
                    ? "bg-[#157046] dark:bg-[#28A76B] text-white"
                    : "text-muted hover:text-ink"
                }`}
                title="Trend Line Chart"
              >
                <LineChartIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            <select
              value={selectedBatchId}
              onChange={(e) => setSelectedBatchId(e.target.value)}
              className="h-8 px-3 rounded-full bg-subtle border border-black/[0.06] dark:border-white/[0.08] text-xs font-medium text-ink focus:outline-none min-w-0 flex-1 xl:w-auto truncate cursor-pointer"
            >
              <option value="all">All Batches</option>
              {allBatches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center p-0.5 rounded-full bg-subtle border border-black/[0.06] dark:border-white/[0.08] shrink-0">
            {(
              [
                { id: "7d", label: "7D" },
                { id: "14d", label: "14D" },
                { id: "30d", label: "30D" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setRange(opt.id)}
                className={`h-7 px-2.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  range === opt.id
                    ? "bg-[#157046] dark:bg-[#28A76B] text-white font-semibold"
                    : "text-muted hover:text-ink"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Inline summary metrics */}
      <div className="grid grid-cols-3 divide-x divide-black/[0.06] dark:divide-white/[0.07] border-b border-black/[0.06] dark:border-white/[0.07]">
        <div className="px-5 py-3">
          <div className="text-[11px] text-muted">Avg Turnout</div>
          <div className="font-heading text-lg font-bold tracking-tight text-ink mt-0.5 tabular-nums">
            {summary.sessionCount > 0 ? `${summary.avgRate}%` : "—"}
          </div>
        </div>

        <div className="px-5 py-3">
          <div className="text-[11px] text-muted">Classes Held</div>
          <div className="font-heading text-lg font-bold tracking-tight text-ink mt-0.5 tabular-nums">
            {summary.sessionCount}
          </div>
        </div>

        <div className="px-5 py-3">
          <div className="text-[11px] text-muted">Peak Turnout</div>
          <div className="font-heading text-lg font-bold tracking-tight text-ink mt-0.5 tabular-nums truncate">
            {summary.peakPresent}{" "}
            <span className="text-xs font-normal font-sans text-muted">
              students
            </span>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-5 pt-5 pb-4">
        <div className="h-52 w-full">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "bar" ? (
                <BarChart
                  data={chartData}
                  barCategoryGap={range === "7d" ? "20%" : "22%"}
                  margin={{ top: 10, right: 6, left: -20, bottom: 4 }}
                >
                  <defs>
                    <pattern
                      id="barDiagonalHatch"
                      width="8"
                      height="8"
                      patternTransform="rotate(45 0 0)"
                      patternUnits="userSpaceOnUse"
                    >
                      <rect
                        width="8"
                        height="8"
                        fill={isDark ? "#18231D" : "#F3F5F4"}
                      />
                      <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="8"
                        stroke={isDark ? "#33483C" : "#B9C5BD"}
                        strokeWidth="3"
                      />
                    </pattern>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? "#1F2E26" : "#EAEFEA"}
                  />
                  <XAxis
                    dataKey="formattedDate"
                    tickLine={false}
                    axisLine={false}
                    tick={renderCustomTick}
                    interval={range === "30d" ? 3 : range === "14d" ? 1 : 0}
                  />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 50, 100]}
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fontSize: 10,
                      fill: isDark ? "#8EA296" : "#637369",
                    }}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    content={<CustomChartTooltip />}
                    cursor={{ fill: isDark ? "#1B282150" : "#E7F5ED60" }}
                  />
                  <Bar
                    dataKey="barRate"
                    radius={[16, 16, 16, 16]}
                    maxBarSize={38}
                    isAnimationActive={true}
                    animationDuration={600}
                    animationEasing="ease-out"
                  >
                    {chartData.map((entry, index) => {
                      const palette = isDark ? BAR_GREENS_DARK : BAR_GREENS_LIGHT;
                      const fillColor = !entry.hasSession
                        ? "url(#barDiagonalHatch)"
                        : entry.isToday
                        ? isDark
                          ? "#28A76B"
                          : "#0E4C2F"
                        : palette[index % palette.length];

                      return <Cell key={`cell-${index}`} fill={fillColor} />;
                    })}
                  </Bar>
                </BarChart>
              ) : (
                <AreaChart
                  data={chartData}
                  margin={{ top: 10, right: 6, left: -20, bottom: 4 }}
                >
                  <defs>
                    <linearGradient id="emeraldTurnoutFade" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={isDark ? "#28A76B" : "#157046"}
                        stopOpacity={0.28}
                      />
                      <stop
                        offset="100%"
                        stopColor={isDark ? "#28A76B" : "#157046"}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDark ? "#1F2E26" : "#EAEFEA"}
                  />
                  <XAxis
                    dataKey="formattedDate"
                    tickLine={false}
                    axisLine={false}
                    tick={renderCustomTick}
                    interval={range === "30d" ? 3 : range === "14d" ? 1 : 0}
                  />
                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 50, 100]}
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fontSize: 10,
                      fill: isDark ? "#8EA296" : "#637369",
                    }}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="rate"
                    connectNulls={true}
                    stroke={isDark ? "#4AD28E" : "#157046"}
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#emeraldTurnoutFade)"
                    dot={{
                      r: 3.5,
                      strokeWidth: 2,
                      fill: isDark ? "#131C17" : "#FFFFFF",
                      stroke: isDark ? "#4AD28E" : "#157046",
                    }}
                    activeDot={{
                      r: 5,
                      strokeWidth: 0,
                      fill: isDark ? "#63D699" : "#157046",
                    }}
                    isAnimationActive={true}
                    animationDuration={650}
                    animationEasing="ease-out"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-muted">
              Loading chart...
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
