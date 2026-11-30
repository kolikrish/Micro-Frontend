"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  getBatchAttendance,
  getTeacherBatches,
  useDataVersion,
  useUser,
  type BatchAttendanceEntry,
  type BatchItem,
} from "@repo/local-db";
import { LoadingSpinner, PageLoadingFallback } from "@repo/ui";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { AttendanceView } from "@/components/attendance/attendance-view";

function getTodayString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function AttendanceContent() {
  const searchParams = useSearchParams();
  const batchParam = searchParams.get("batchId") || "";
  const dateParam = searchParams.get("date") || getTodayString();

  const { user, isLoading: authLoading } = useUser();
  const dataVersion = useDataVersion();

  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [resolvedBatchId, setResolvedBatchId] = useState<string>("");
  const [entries, setEntries] = useState<BatchAttendanceEntry[]>([]);
  const [isRecorded, setIsRecorded] = useState(false);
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
      const loadedBatches = await getTeacherBatches();
      const sortedBatches = [...loadedBatches].sort((a, b) =>
        a.name.localeCompare(b.name)
      );
      const activeBatchId = batchParam || sortedBatches[0]?.id || "";

      let loadedEntries: BatchAttendanceEntry[] = [];
      let recorded = false;

      if (activeBatchId) {
        const res = await getBatchAttendance(activeBatchId, dateParam);
        loadedEntries = res.entries || [];
        recorded = res.isRecorded;
      }

      if (cancelled) return;
      setBatches(sortedBatches);
      setResolvedBatchId(activeBatchId);
      setEntries(loadedEntries);
      setIsRecorded(recorded);
      setIsLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, batchParam, dateParam, dataVersion]);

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
        <AttendanceView
          initialBatches={batches}
          initialBatchId={resolvedBatchId}
          initialDate={dateParam}
          initialEntries={entries}
          initialIsRecorded={isRecorded}
        />
      )}
    </DashboardShell>
  );
}

export default function AttendancePage() {
  return (
    <Suspense fallback={<PageLoadingFallback />}>
      <AttendanceContent />
    </Suspense>
  );
}
