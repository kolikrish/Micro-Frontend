"use client";

import { useEffect, useState } from "react";
import {
  getExecutiveDashboardData,
  useDataVersion,
  useUser,
  type ExecutiveDashboardData,
} from "@repo/local-db";
import { LoadingSpinner, PageLoadingFallback } from "@repo/ui";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useUser();
  const dataVersion = useDataVersion();
  const [data, setData] = useState<ExecutiveDashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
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
      const res = await getExecutiveDashboardData();
      if (cancelled) return;
      if (res.error || !res.data) {
        setError(res.error || "Unknown error.");
      } else {
        setError(null);
        setData(res.data);
      }
      setIsLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, dataVersion]);

  if (authLoading || !user) {
    return <PageLoadingFallback />;
  }

  return (
    <DashboardShell>
      {isLoading ? (
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner size={28} />
        </div>
      ) : error || !data ? (
        <div className="p-8 text-center text-xs text-red-500">
          Failed to load dashboard: {error || "Unknown error."}
        </div>
      ) : (
        <DashboardView initialData={data} />
      )}
    </DashboardShell>
  );
}
