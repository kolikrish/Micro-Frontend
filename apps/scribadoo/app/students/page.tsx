"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useUser } from "@repo/local-db";
import { LoadingSpinner, PageLoadingFallback } from "@repo/ui";
import { useDashboard } from "@/context/dashboard-context";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StudentsView } from "@/components/students/students-view";

function StudentsContent() {
  const searchParams = useSearchParams();
  const initialBatchId = searchParams.get("batchId") || undefined;

  const { user, isLoading: authLoading } = useUser();
  const { students, batches, isLoaded } = useDashboard();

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
        <StudentsView
          initialStudents={students}
          initialBatches={batches}
          initialBatchId={initialBatchId}
        />
      )}
    </DashboardShell>
  );
}

export default function StudentsPage() {
  return (
    <Suspense fallback={<PageLoadingFallback />}>
      <StudentsContent />
    </Suspense>
  );
}
