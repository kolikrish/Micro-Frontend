"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  getMonthlyFees,
  getTeacherBatches,
  useDataVersion,
  useUser,
  type BatchItem,
  type MonthlyFeeSummary,
  type StudentFeeEntry,
} from "@repo/local-db";
import { LoadingSpinner, PageLoadingFallback } from "@repo/ui";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { FeesView } from "@/components/fees/fees-view";

function getCurrentMonthString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function FeesContent() {
  const searchParams = useSearchParams();
  const selectedMonth = searchParams.get("month") || getCurrentMonthString();

  const { user, isLoading: authLoading } = useUser();
  const dataVersion = useDataVersion();

  const [entries, setEntries] = useState<StudentFeeEntry[]>([]);
  const [summary, setSummary] = useState<MonthlyFeeSummary>({
    month: selectedMonth,
    totalBilled: 0,
    totalCollected: 0,
    totalPending: 0,
    totalStudents: 0,
    paidCount: 0,
    pendingCount: 0,
    partiallyPaidCount: 0,
  });
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      window.location.assign("/login");
    }
  }, [authLoading, user]);

  useEffect(() => {
    if (authLoading || !user) return;
    let cancelled = false;

    async function load() {
      const [feeData, loadedBatches] = await Promise.all([
        getMonthlyFees(selectedMonth),
        getTeacherBatches(),
      ]);

      if (cancelled) return;
      setEntries(feeData.entries || []);
      setSummary(feeData.summary);
      setBatches(
        [...loadedBatches].sort((a, b) => a.name.localeCompare(b.name))
      );
      setIsLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, selectedMonth, dataVersion]);

  if (authLoading || !user) {
    return <PageLoadingFallback />;
  }

  return (
    <DashboardShell>
      {isLoading ? (
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner size={28} />
        </div>
      ) : (
        <FeesView
          key={selectedMonth}
          initialMonth={selectedMonth}
          initialEntries={entries}
          initialSummary={summary}
          batches={batches}
        />
      )}
    </DashboardShell>
  );
}

export default function FeesPage() {
  return (
    <Suspense fallback={<PageLoadingFallback />}>
      <FeesContent />
    </Suspense>
  );
}
