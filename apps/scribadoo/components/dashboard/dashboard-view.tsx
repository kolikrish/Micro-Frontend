"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  useUser,
  markBatchAllPresentToday,
  type ExecutiveDashboardData,
  type OverdueStudentItem,
  type StudentFeeEntry,
  type PaymentMethod,
} from "@repo/local-db";

import { DashboardHeader } from "./dashboard-header";
import { TodayTimeline } from "./today-timeline";
import { ActionQueue } from "./action-queue";
import { AttendanceAnalyticsCard } from "./attendance-analytics-card";
import { MonthlyCollectionCard } from "./monthly-collection-card";
import { ClassTimerCard } from "./class-timer-card";
import { BroadcastNoticeModal } from "./broadcast-notice-modal";
import { QuickRollCallModal } from "./quick-roll-call-modal";
import { QuickCollectModal } from "./quick-collect-modal";
import { WhatsappReminderModal } from "./whatsapp-reminder-modal";
import { RecordPaymentModal } from "@/components/fees/record-payment-modal";
import { ReceiptModal } from "@/components/fees/receipt-modal";
import { StatusBadge, StudentAvatar } from "@repo/ui";
import {
  CreditCard,
  MessageCircle,
  ArrowRight,
  ArrowUpRight,
  CheckSquare,
  CalendarClock,
  TrendingUp,
} from "lucide-react";
import { formatTime12 } from "@/lib/utils";

interface DashboardViewProps {
  initialData: ExecutiveDashboardData;
}

export function DashboardView({ initialData }: DashboardViewProps) {
  const { profile, user } = useUser();
  const fullName = profile?.fullName || user?.email?.split("@")[0] || "Teacher";

  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);
  const [broadcastTemplate, setBroadcastTemplate] = useState<"timing" | "fees">("timing");
  const [isQuickRollCallOpen, setIsQuickRollCallOpen] = useState(false);
  const [isQuickCollectOpen, setIsQuickCollectOpen] = useState(false);
  const [reminderStudent, setReminderStudent] = useState<OverdueStudentItem | null>(null);

  const [paymentModalEntry, setPaymentModalEntry] = useState<StudentFeeEntry | null>(null);
  const [receiptModalData, setReceiptModalData] = useState<{
    receiptNumber: string;
    studentName: string;
    parentName?: string | null;
    parentPhone?: string | null;
    amount: number;
    paymentMethod: PaymentMethod;
    paymentDate?: string;
    month: string;
    teacherName?: string;
  } | null>(null);

  const {
    todayFormatted,
    todayBatches,
    allBatchesList,
    actionQueue,
    financials,
    overdueStudents,
    attendanceAnalytics,
  } = initialData;

  const todayBatchIds = todayBatches.map((b) => b.id);

  const overviewStats = useMemo(() => {
    const recordedToday = todayBatches.filter((b) => b.isRecordedToday).length;
    const totalPresentToday = todayBatches.reduce(
      (sum, b) => sum + (b.attendanceStats?.present || 0),
      0
    );
    const nextUnrecorded = todayBatches.find((b) => !b.isRecordedToday) || todayBatches[0] || null;
    return {
      recordedToday,
      totalToday: todayBatches.length,
      totalPresentToday,
      nextUnrecorded,
    };
  }, [todayBatches]);

  const handleMarkAllPresent = async (batchId: string) => {
    await markBatchAllPresentToday(batchId);
  };

  const handleOpenPayment = (student: OverdueStudentItem) => {
    const entry: StudentFeeEntry = {
      fee_record_id: student.feeRecordId,
      student_id: student.studentId,
      student_name: student.studentName,
      grade: student.grade,
      parent_name: student.parentName,
      parent_phone: student.parentPhone,
      enrolled_batches: student.enrolledBatchNames.map((name) => ({
        batch_id: "",
        batch_name: name,
        fee: 0,
      })),
      month: student.month,
      amount_due: student.amountDue,
      amount_paid: Math.max(0, student.amountDue - student.balanceRemaining),
      discount: 0,
      balance_remaining: student.balanceRemaining,
      status: "pending",
      due_date: null,
    };
    setPaymentModalEntry(entry);
  };

  const handlePaymentSuccess = (
    receiptNumber: string,
    studentName: string,
    amount: number,
    method: PaymentMethod,
    month: string
  ) => {
    const student = overdueStudents.find((s) => s.studentName === studentName);
    setReceiptModalData({
      receiptNumber,
      studentName,
      parentName: student?.parentName,
      parentPhone: student?.parentPhone,
      amount,
      paymentMethod: method,
      month,
      teacherName: fullName,
    });
  };

  return (
    <div className="space-y-6">
      <DashboardHeader
        teacherName={fullName}
        todayFormatted={todayFormatted}
        onOpenQuickRollCall={() => setIsQuickRollCallOpen(true)}
        onOpenBroadcastNotice={() => {
          setBroadcastTemplate("timing");
          setIsBroadcastOpen(true);
        }}
        onOpenQuickCollect={() => setIsQuickCollectOpen(true)}
      />

      {/* Row 1: Donezo 4-card KPI grid (Hero Emerald card + 3 surface cards) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Emerald Hero */}
        <div className="emerald-hero-card rounded-[20px] p-5 text-white shadow-md shadow-[#157046]/15 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-white/90">Collected</span>
            <Link
              href="/fees"
              className="w-8 h-8 rounded-full bg-white text-[#115E3A] flex items-center justify-center hover:scale-105 transition-transform"
              title="Open Fees Ledger"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="font-heading text-3xl sm:text-4xl font-bold tracking-tight tabular-nums">
            ₹{financials.totalCollected.toLocaleString("en-IN")}
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-100/90 tabular-nums">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/15 text-white text-[11px] font-semibold">
              <TrendingUp className="w-3 h-3" />
              {financials.clearanceRate}%
            </span>
            <span>
              {financials.paidStudentsCount} of {financials.totalStudents} cleared
            </span>
          </div>
        </div>

        {/* Card 2: Pending Dues */}
        <div className="bg-surface border border-black/[0.07] dark:border-white/[0.08] rounded-[20px] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-ink">Pending Dues</span>
            <Link
              href="/fees"
              className="w-8 h-8 rounded-full border border-black/[0.1] dark:border-white/[0.14] hover:bg-subtle text-ink flex items-center justify-center transition-colors"
              title="Review Pending Fees"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-ink tabular-nums">
            ₹{financials.totalPending.toLocaleString("en-IN")}
          </div>

          <div className="flex items-center gap-2 text-xs text-muted tabular-nums">
            <span className="px-1.5 py-0.5 rounded-md bg-[#E7F5ED] dark:bg-[#143624] text-[#157046] dark:text-[#63D699] text-[11px] font-semibold">
              {financials.pendingStudentsCount}
            </span>
            <span>
              {financials.pendingStudentsCount === 1 ? "student" : "students"} due
            </span>
          </div>
        </div>

        {/* Card 3: Overall Attendance */}
        <div className="bg-surface border border-black/[0.07] dark:border-white/[0.08] rounded-[20px] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-ink">Overall Attendance</span>
            <Link
              href="/attendance"
              className="w-8 h-8 rounded-full border border-black/[0.1] dark:border-white/[0.14] hover:bg-subtle text-ink flex items-center justify-center transition-colors"
              title="View Attendance"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-ink tabular-nums">
            {attendanceAnalytics.totalSessions > 0
              ? `${attendanceAnalytics.overallRate}%`
              : "—"}
          </div>

          <div className="flex items-center gap-2 text-xs text-muted tabular-nums">
            <span className="px-1.5 py-0.5 rounded-md bg-[#E7F5ED] dark:bg-[#143624] text-[#157046] dark:text-[#63D699] text-[11px] font-semibold">
              {attendanceAnalytics.totalSessions}
            </span>
            <span>
              {attendanceAnalytics.totalSessions === 1 ? "session" : "sessions"} logged
            </span>
          </div>
        </div>

        {/* Card 4: Today's Roll Call */}
        <div className="bg-surface border border-black/[0.07] dark:border-white/[0.08] rounded-[20px] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-ink">Today&apos;s Roll Call</span>
            <Link
              href="/attendance"
              className="w-8 h-8 rounded-full border border-black/[0.1] dark:border-white/[0.14] hover:bg-subtle text-ink flex items-center justify-center transition-colors"
              title="Open Roll Call"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-ink tabular-nums">
            {overviewStats.totalToday === 0
              ? "No classes"
              : overviewStats.recordedToday === overviewStats.totalToday
              ? `${overviewStats.totalPresentToday} Present`
              : `${overviewStats.recordedToday}/${overviewStats.totalToday}`}
          </div>

          <div className="text-xs text-[#157046] dark:text-[#63D699] font-medium tabular-nums">
            {overviewStats.totalToday}{" "}
            {overviewStats.totalToday === 1 ? "batch" : "batches"} scheduled today
          </div>
        </div>
      </section>

      {/* Row 2: Bento Middle — Attendance Analytics + Today's Focus + Today's Batches */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-6">
          <AttendanceAnalyticsCard
            points={attendanceAnalytics?.points || []}
            allBatches={allBatchesList}
          />
        </div>

        {/* Reminders / Next Class Focus card (Donezo middle bento card) */}
        <section className="lg:col-span-3 bg-surface border border-black/[0.07] dark:border-white/[0.08] rounded-[20px] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-heading font-light text-ink">
              Class Focus
            </h2>
            <CalendarClock className="w-4 h-4 text-[#157046] dark:text-[#63D699]" />
          </div>

          {overviewStats.nextUnrecorded ? (
            <div className="space-y-1.5">
              <div className="text-xs font-medium text-[#157046] dark:text-[#63D699]">
                {overviewStats.nextUnrecorded.isRecordedToday
                  ? "Recorded Batch"
                  : "Next Roll Call"}
              </div>
              <div className="font-heading text-xl font-bold text-ink leading-snug">
                {overviewStats.nextUnrecorded.name}
              </div>
              <p className="text-xs text-muted tabular-nums">
                Time:{" "}
                {overviewStats.nextUnrecorded.startTime
                  ? formatTime12(overviewStats.nextUnrecorded.startTime)
                  : "Flexible"}{" "}
                · {overviewStats.nextUnrecorded.studentCount} students
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="font-heading text-lg font-bold text-ink">
                No Classes Today
              </div>
              <p className="text-xs text-muted leading-relaxed">
                Start an instant roll call or review attendance for any batch.
              </p>
            </div>
          )}

          {overviewStats.nextUnrecorded &&
          !overviewStats.nextUnrecorded.isRecordedToday ? (
            <button
              type="button"
              onClick={() => handleMarkAllPresent(overviewStats.nextUnrecorded!.id)}
              className="w-full h-11 px-4 rounded-full emerald-hero-card hover:opacity-95 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm shadow-[#157046]/20 transition-all active:scale-[0.98] cursor-pointer"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Mark All Present</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsQuickRollCallOpen(true)}
              className="w-full h-11 px-4 rounded-full emerald-hero-card hover:opacity-95 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-sm shadow-[#157046]/20 transition-all active:scale-[0.98] cursor-pointer"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Start Roll Call</span>
            </button>
          )}
        </section>

        <div className="lg:col-span-3">
          <TodayTimeline
            todayBatches={todayBatches}
            onMarkAllPresent={handleMarkAllPresent}
          />
        </div>
      </div>

      {/* Row 3: Bento Bottom — Pending Fee Collections + Half-Donut Progress + Dark Wave Timer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-5 bg-surface border border-black/[0.07] dark:border-white/[0.08] rounded-[20px] overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-base font-heading font-light text-ink">
                Pending Fee Collections
              </h2>
              <span className="text-xs text-muted tabular-nums">
                {overdueStudents.length}
              </span>
            </div>

            <Link
              href="/fees"
              className="h-7 px-3 rounded-full border border-black/[0.09] dark:border-white/[0.12] hover:bg-subtle text-xs font-medium text-ink inline-flex items-center gap-1 transition-colors group"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {overdueStudents.length === 0 ? (
            <div className="px-5 py-10 text-center flex-1 flex items-center justify-center">
              <p className="text-xs font-medium text-muted">
                All enrolled students are cleared for {financials.month}.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06] max-h-[320px] overflow-y-auto flex-1">
              {overdueStudents.map((student) => {
                const isPartial =
                  student.amountDue > student.balanceRemaining &&
                  student.balanceRemaining > 0;
                return (
                  <div
                    key={student.studentId}
                    className="px-5 py-3 hover:bg-subtle/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 transition-colors"
                  >
                    <div className="flex items-center justify-between sm:justify-start gap-3 min-w-0">
                      <div className="flex items-center gap-3 min-w-0">
                        <StudentAvatar name={student.studentName} size="md" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/students/${student.studentId}`}
                              className="text-sm font-semibold text-ink hover:text-[#157046] dark:hover:text-[#63D699] truncate capitalize"
                            >
                              {student.studentName}
                            </Link>
                            <StatusBadge
                              status={isPartial ? "partially_paid" : "pending"}
                              label={isPartial ? "Partial" : "Pending"}
                            />
                          </div>
                          <div className="text-xs text-muted truncate mt-0.5">
                            {student.parentName || "Parent"} ·{" "}
                            {student.enrolledBatchNames.join(", ") || "Batch"}
                          </div>
                        </div>
                      </div>

                      <div className="text-right sm:hidden shrink-0">
                        <div className="text-sm font-semibold text-ink tabular-nums">
                          ₹{student.balanceRemaining.toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end sm:justify-start gap-2.5 shrink-0">
                      <div className="text-right hidden sm:block">
                        <div className="text-sm font-semibold text-ink tabular-nums">
                          ₹{student.balanceRemaining.toLocaleString("en-IN")}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setReminderStudent(student)}
                          className="h-8 w-8 rounded-full border border-black/[0.08] dark:border-white/[0.1] bg-surface hover:bg-subtle text-muted hover:text-[#157046] dark:hover:text-[#63D699] flex items-center justify-center transition-colors cursor-pointer active:scale-95"
                          title="Send WhatsApp Reminder"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenPayment(student)}
                          className="h-8 px-3 rounded-full bg-[#157046] hover:bg-[#105A37] dark:bg-[#28A76B] dark:hover:bg-[#208A58] text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer active:scale-95"
                          title="Collect Payment"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>Collect</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="lg:col-span-4">
          <MonthlyCollectionCard
            month={financials.month}
            totalBilled={financials.totalBilled}
            totalCollected={financials.totalCollected}
            totalPending={financials.totalPending}
            clearanceRate={financials.clearanceRate}
            totalStudents={financials.totalStudents}
            paidStudentsCount={financials.paidStudentsCount}
            pendingStudentsCount={financials.pendingStudentsCount}
          />
        </div>

        <div className="lg:col-span-3">
          <ClassTimerCard />
        </div>
      </div>

      {/* Follow-ups & Alerts */}
      <ActionQueue
        unrecordedBatches={actionQueue.unrecordedTodayBatches}
        consecutiveAbsences={actionQueue.consecutiveAbsences}
        overdueSummary={actionQueue.overdueSummary}
        teacherName={fullName}
        onMarkAllPresent={handleMarkAllPresent}
        onOpenBroadcastFeeReminder={() => {
          setBroadcastTemplate("fees");
          setIsBroadcastOpen(true);
        }}
      />

      {/* Action modals */}
      <BroadcastNoticeModal
        isOpen={isBroadcastOpen}
        onClose={() => setIsBroadcastOpen(false)}
        batches={allBatchesList}
        teacherName={fullName}
        initialTemplate={broadcastTemplate}
      />

      <QuickRollCallModal
        isOpen={isQuickRollCallOpen}
        onClose={() => setIsQuickRollCallOpen(false)}
        batches={allBatchesList}
        todayBatchIds={todayBatchIds}
      />

      <QuickCollectModal
        isOpen={isQuickCollectOpen}
        onClose={() => setIsQuickCollectOpen(false)}
        overdueStudents={overdueStudents}
        onSelectStudent={handleOpenPayment}
      />

      {reminderStudent && (
        <WhatsappReminderModal
          isOpen={Boolean(reminderStudent)}
          onClose={() => setReminderStudent(null)}
          student={reminderStudent}
          teacherName={fullName}
        />
      )}

      {paymentModalEntry && (
        <RecordPaymentModal
          isOpen={Boolean(paymentModalEntry)}
          onClose={() => setPaymentModalEntry(null)}
          entry={paymentModalEntry}
          onSuccess={handlePaymentSuccess}
        />
      )}

      {receiptModalData && (
        <ReceiptModal
          isOpen={Boolean(receiptModalData)}
          onClose={() => setReceiptModalData(null)}
          receiptData={receiptModalData}
        />
      )}
    </div>
  );
}
