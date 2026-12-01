"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  getStudentAttendanceHistory,
  getStudentById,
  getStudentFeeHistory,
  getTeacherBatches,
  useDataVersion,
  useUser,
  type BatchItem,
  type StudentAttendanceSummary,
  type StudentFeeHistory,
  type StudentItem,
} from "@repo/local-db";
import { LoadingSpinner, PageLoadingFallback } from "@repo/ui";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StudentProfileView } from "@/components/students/student-profile-view";

function StudentDetailContent() {
  const params = useParams<{ id: string }>();
  const studentId = params?.id || "";

  const { user, isLoading: authLoading } = useUser();
  const dataVersion = useDataVersion();

  const [student, setStudent] = useState<StudentItem | null>(null);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [attendanceSummary, setAttendanceSummary] =
    useState<StudentAttendanceSummary | null>(null);
  const [feeHistory, setFeeHistory] = useState<StudentFeeHistory>({
    records: [],
    transactions: [],
    totalLifetimePaid: 0,
    totalPendingDues: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [notFoundState, setNotFoundState] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      window.location.assign("/login");
    }
  }, [authLoading, user]);

  useEffect(() => {
    if (authLoading || !user || !studentId) return;
    let cancelled = false;

    async function load() {
      const [foundStudent, loadedBatches, attendanceRes, feeRes] =
        await Promise.all([
          getStudentById(studentId),
          getTeacherBatches(),
          getStudentAttendanceHistory(studentId),
          getStudentFeeHistory(studentId),
        ]);

      if (cancelled) return;

      if (!foundStudent) {
        setNotFoundState(true);
        setIsLoading(false);
        return;
      }

      setNotFoundState(false);
      setStudent(foundStudent);
      setBatches(
        [...loadedBatches].sort((a, b) => a.name.localeCompare(b.name))
      );
      setAttendanceSummary(attendanceRes.summary || null);
      setFeeHistory(feeRes);
      setIsLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, studentId, dataVersion]);

  if (authLoading || !user) {
    return <PageLoadingFallback />;
  }

  return (
    <DashboardShell>
      {isLoading ? (
        <div className="flex min-h-[50vh] items-center justify-center">
          <LoadingSpinner size={28} />
        </div>
      ) : notFoundState || !student ? (
        <div className="mx-auto max-w-md py-16 text-center">
          <h1 className="font-heading text-xl font-light text-[#18181B] dark:text-[#EDEDED]">
            Student not found
          </h1>
          <p className="mt-2 text-xs text-[#71717A] dark:text-[#A1A1AA]">
            This student record may have been deleted from your local workspace.
          </p>
          <Link
            href="/students"
            className="mt-5 inline-flex h-9 items-center rounded-xl bg-[#18181B] dark:bg-[#EDEDED] px-4 text-xs font-semibold text-white dark:text-[#121212]"
          >
            Back to students
          </Link>
        </div>
      ) : (
        <StudentProfileView
          student={student}
          batches={batches}
          initialAttendanceSummary={attendanceSummary}
          initialFeeHistory={feeHistory}
        />
      )}
    </DashboardShell>
  );
}

export default function StudentDetailPage() {
  return (
    <Suspense fallback={<PageLoadingFallback />}>
      <StudentDetailContent />
    </Suspense>
  );
}
