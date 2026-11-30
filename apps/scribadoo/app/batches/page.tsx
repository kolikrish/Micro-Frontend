"use client";

import { useEffect } from "react";
import { useUser } from "@repo/local-db";
import { LoadingSpinner, PageLoadingFallback } from "@repo/ui";
import { useDashboard } from "@/context/dashboard-context";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { BatchesView } from "@/components/batches/batches-view";

export default function BatchesPage() {
  const { user, isLoading: authLoading } = useUser();
  const { batches, isLoaded } = useDashboard();

  useEffect(() => {
    if (!authLoading && !user) {
      window.location.assign("/login");
    }
  }, [authLoading, user]);

  if (authLoading || !user) {
    return <PageLoadingFallback />;
  }

  return (
    <DashboardShell>
      {!isLoaded ? (
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner size={28} />
        </div>
      ) : (
        <BatchesView initialBatches={batches} />
      )}
    </DashboardShell>
  );
}
