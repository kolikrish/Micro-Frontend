"use client";

import React, { useState, useMemo, useCallback, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  useUser,
  type StudentFeeEntry,
  type MonthlyFeeSummary,
  type PaymentMethod,
} from "@repo/local-db";
import { RecordPaymentModal } from "./record-payment-modal";
import { BulkPaymentModal } from "./bulk-payment-modal";
import { ReceiptModal } from "./receipt-modal";
import {
  ViewModeToggle,
  SearchBar,
  BatchFilterDropdown,
  StudentAvatar,
  StatusBadge,
} from "@repo/ui";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Check,
  CreditCard,
  MessageCircle,
  Receipt,
  CheckSquare,
  Square,
  Users,
  X,
} from "lucide-react";

interface FeesViewProps {
  initialMonth: string;
  initialEntries: StudentFeeEntry[];
  initialSummary: MonthlyFeeSummary;
  batches?: Array<{
    id: string;
    name: string;
    subject?: string | null;
    default_monthly_fee: number;
  }>;
}

function getCurrentMonthString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function formatMonthDisplay(monthStr: string) {
  try {
    const [y, m] = monthStr.split("-").map(Number);
    const date = new Date(y, m - 1, 1);
    return date.toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    });
  } catch {
    return monthStr;
  }
}

function shiftMonth(monthStr: string, delta: number) {
  try {
    const [y, m] = monthStr.split("-").map(Number);
    const date = new Date(y, m - 1 + delta, 1);
    const nextY = date.getFullYear();
    const nextM = String(date.getMonth() + 1).padStart(2, "0");
    return `${nextY}-${nextM}`;
  } catch {
    return monthStr;
  }
}

export function FeesView({
  initialMonth,
  initialEntries = [],
  initialSummary,
  batches = [],
}: FeesViewProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { profile, user } = useUser();
  const teacherName = profile?.fullName || user?.email?.split("@")[0] || "Teacher";

  const [selectedMonth, setSelectedMonth] = useState<string>(initialMonth || getCurrentMonthString());
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "paid" | "partially_paid">("all");
  const [selectedBatchId, setSelectedBatchId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");

  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkSuccessBanner, setBulkSuccessBanner] = useState<{
    count: number;
    total: number;
  } | null>(null);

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

  const isCurrentMonth = selectedMonth === getCurrentMonthString();

  const navigateToMonth = (month: string) => {
    setSelectedMonth(month);
    setSelectedStudentIds(new Set());
    startTransition(() => {
      router.push(`/fees?month=${month}`, { scroll: false });
    });
  };

  const handleShiftMonth = (delta: number) => {
    const next = shiftMonth(selectedMonth, delta);
    navigateToMonth(next);
  };

  const handleSetCurrentMonth = () => {
    const curr = getCurrentMonthString();
    navigateToMonth(curr);
  };

  const filteredEntries = useMemo(() => {
    let result = initialEntries;

    if (filterStatus === "pending") {
      result = result.filter((e) => e.status === "pending" || e.status === "overdue");
    } else if (filterStatus === "paid") {
      result = result.filter((e) => e.status === "paid");
    } else if (filterStatus === "partially_paid") {
      result = result.filter((e) => e.status === "partially_paid");
    }

    if (selectedBatchId !== "all") {
      result = result.filter((e) =>
        e.enrolled_batches.some((b) => b.batch_id === selectedBatchId)
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (e) =>
          e.student_name.toLowerCase().includes(q) ||
          e.parent_name?.toLowerCase().includes(q) ||
          e.parent_phone?.includes(q) ||
          e.grade?.toLowerCase().includes(q) ||
          e.enrolled_batches.some((b) => b.batch_name.toLowerCase().includes(q))
      );
    }

    return [...result].sort((a, b) => {
      const aPaid = a.status === "paid" || a.balance_remaining <= 0;
      const bPaid = b.status === "paid" || b.balance_remaining <= 0;
      if (aPaid !== bPaid) {
        return aPaid ? 1 : -1;
      }
      if (b.balance_remaining !== a.balance_remaining) {
        return b.balance_remaining - a.balance_remaining;
      }
      return a.student_name.localeCompare(b.student_name);
    });
  }, [initialEntries, filterStatus, selectedBatchId, searchQuery]);

  const pendingFilteredEntries = useMemo(() => {
    return filteredEntries.filter((e) => e.balance_remaining > 0);
  }, [filteredEntries]);

  const allPendingSelected = useMemo(() => {
    if (pendingFilteredEntries.length === 0) return false;
    return pendingFilteredEntries.every((e) => selectedStudentIds.has(e.student_id));
  }, [pendingFilteredEntries, selectedStudentIds]);

  const isIndeterminate = useMemo(() => {
    if (allPendingSelected || pendingFilteredEntries.length === 0) return false;
    return pendingFilteredEntries.some((e) => selectedStudentIds.has(e.student_id));
  }, [allPendingSelected, pendingFilteredEntries, selectedStudentIds]);

  const toggleSelectStudent = useCallback((studentId: string) => {
    setSelectedStudentIds((prev) => {
      const next = new Set(prev);
      if (next.has(studentId)) {
        next.delete(studentId);
      } else {
        next.add(studentId);
      }
      return next;
    });
  }, []);

  const toggleSelectAllPending = () => {
    if (allPendingSelected) {
      setSelectedStudentIds((prev) => {
        const next = new Set(prev);
        pendingFilteredEntries.forEach((e) => next.delete(e.student_id));
        return next;
      });
    } else {
      setSelectedStudentIds((prev) => {
        const next = new Set(prev);
        pendingFilteredEntries.forEach((e) => next.add(e.student_id));
        return next;
      });
    }
  };

  const clearSelection = () => {
    setSelectedStudentIds(new Set());
  };

  const selectedEntriesList = useMemo(() => {
    return initialEntries.filter((e) => selectedStudentIds.has(e.student_id));
  }, [initialEntries, selectedStudentIds]);

  const totalSelectedDue = useMemo(() => {
    return selectedEntriesList.reduce(
      (sum, e) => sum + (e.balance_remaining > 0 ? e.balance_remaining : 0),
      0
    );
  }, [selectedEntriesList]);

  const handleSinglePaymentSuccess = (
    receiptNumber: string,
    studentName: string,
    amount: number,
    method: PaymentMethod,
    month: string
  ) => {
    const entry = initialEntries.find((e) => e.student_name === studentName);
    setReceiptModalData({
      receiptNumber,
      studentName,
      parentName: entry?.parent_name,
      parentPhone: entry?.parent_phone,
      amount,
      paymentMethod: method,
      month,
      teacherName,
    });
  };

  const handleBulkPaymentSuccess = (count: number, total: number) => {
    setSelectedStudentIds(new Set());
    setBulkSuccessBanner({ count, total });
    setTimeout(() => {
      setBulkSuccessBanner(null);
    }, 6000);
  };

  const renderFeeCard = useCallback(
    (entry: StudentFeeEntry) => {
      const isSelected = selectedStudentIds.has(entry.student_id);

      const cleanPhone = (entry.parent_phone || "").replace(/\D/g, "");
      const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
      const monthName = formatMonthDisplay(entry.month);

      const waReminderLink = waPhone
        ? `https://wa.me/${waPhone}?text=${encodeURIComponent(
            `Hi ${entry.parent_name || "Parent"}, this is a gentle tuition fee reminder for ${entry.student_name} for ${monthName}. Balance pending: ₹${entry.balance_remaining}. Thank you! - ${teacherName}`
          )}`
        : null;

      return (
        <div
          key={entry.student_id}
          className={`bg-surface rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors ${
            isSelected
              ? "border-[#157046] dark:border-[#28A76B]"
              : "border-black/[0.07] dark:border-white/[0.08] hover:border-black/[0.15] dark:hover:border-white/[0.15]"
          }`}
        >
          <div className="p-4 sm:p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => toggleSelectStudent(entry.student_id)}
                  disabled={entry.balance_remaining <= 0}
                  title={entry.balance_remaining > 0 ? "Select student" : "Fee fully paid"}
                  className="mt-1 cursor-pointer disabled:opacity-30 shrink-0"
                >
                  {isSelected ? (
                    <CheckSquare className="w-4 h-4 text-ink" />
                  ) : (
                    <Square className="w-4 h-4 text-muted" />
                  )}
                </button>

                <StudentAvatar name={entry.student_name} size="md" />

                <div className="flex flex-col min-w-0">
                  <span className="font-heading font-bold text-sm text-ink truncate capitalize">
                    {entry.student_name}
                  </span>
                  <span className="text-xs text-muted truncate">
                    {entry.grade || "Student"} {entry.parent_name ? `· ${entry.parent_name}` : ""}
                  </span>
                </div>
              </div>

              <StatusBadge status={entry.status} />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {entry.enrolled_batches.length > 0 ? (
                entry.enrolled_batches.map((b) => (
                  <span
                    key={b.batch_id}
                    className="px-2 py-0.5 rounded-md bg-subtle text-xs font-medium text-muted"
                  >
                    {b.batch_name}
                  </span>
                ))
              ) : (
                <span className="text-xs text-muted">No batches</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-black/[0.06] dark:divide-white/[0.07] border-t border-black/[0.06] dark:border-white/[0.07] text-xs">
            <div className="px-4 py-3">
              <span className="text-xs text-muted block">Fee Due</span>
              <span className="font-heading font-semibold text-sm text-ink tabular-nums">
                ₹{Number(entry.amount_due - entry.discount).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="px-4 py-3">
              <span className="text-xs text-muted block">Paid</span>
              <span className="font-heading text-sm text-muted tabular-nums">
                ₹{Number(entry.amount_paid).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="px-4 py-3">
              <span className="text-xs text-muted block">Balance</span>
              <span className="font-heading font-bold text-sm text-ink tabular-nums">
                ₹{Number(entry.balance_remaining).toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="px-4 sm:px-5 py-3 bg-subtle/70 border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-2">
            {entry.balance_remaining > 0 ? (
              <button
                type="button"
                onClick={() => setPaymentModalEntry(entry)}
                className="flex-1 h-8 rounded-lg bg-[#157046] hover:bg-[#105A37] dark:bg-[#28A76B] dark:hover:bg-[#208A58] text-white text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Collect fee</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setReceiptModalData({
                    receiptNumber: entry.latest_receipt_number || `REC-${entry.month.replace("-", "")}-001`,
                    studentName: entry.student_name,
                    parentName: entry.parent_name,
                    parentPhone: entry.parent_phone,
                    amount: entry.amount_paid,
                    paymentMethod: entry.last_payment_method || "upi",
                    paymentDate: entry.last_payment_date || undefined,
                    month: entry.month,
                    teacherName,
                  });
                }}
                className="flex-1 h-8 rounded-lg border border-black/[0.08] dark:border-white/[0.1] bg-surface hover:bg-subtle text-xs font-medium text-ink transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Receipt className="w-3.5 h-3.5 text-muted" />
                <span>View receipt</span>
              </button>
            )}

            {entry.balance_remaining > 0 && waReminderLink && (
              <a
                href={waReminderLink}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 px-3 rounded-lg border border-black/[0.08] dark:border-white/[0.1] bg-surface hover:bg-subtle text-muted hover:text-ink text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5"
                title="Send reminder on WhatsApp"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>Remind</span>
              </a>
            )}
          </div>
        </div>
      );
    },
    [selectedStudentIds, teacherName, toggleSelectStudent]
  );

  return (
    <div className="w-full flex flex-col gap-6 pb-28">
      {/* Header toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl text-ink font-light tracking-tight">
            Fee Ledger
          </h1>
          <p className="text-muted text-xs sm:text-sm pt-1">
            Monthly billing cycles, payment collection, WhatsApp reminders, and receipts.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-surface border border-black/[0.08] dark:border-white/[0.1] rounded-xl p-1 h-9">
          <button
            type="button"
            onClick={() => handleShiftMonth(-1)}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-muted hover:text-ink hover:bg-subtle transition-colors cursor-pointer"
            title="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 px-2 text-xs font-medium text-ink tabular-nums">
            <Calendar className="w-3.5 h-3.5 text-muted" />
            <span>{formatMonthDisplay(selectedMonth)}</span>
          </div>

          <button
            type="button"
            onClick={() => handleShiftMonth(1)}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-muted hover:text-ink hover:bg-subtle transition-colors cursor-pointer"
            title="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {!isCurrentMonth && (
            <button
              type="button"
              onClick={handleSetCurrentMonth}
              className="ml-1 px-2.5 h-7 rounded-lg text-xs font-semibold bg-subtle text-ink hover:bg-[#EAEAE6] dark:hover:bg-[#303030] transition-colors cursor-pointer"
            >
              Current
            </button>
          )}
        </div>
      </div>

      {bulkSuccessBanner && (
        <div className="p-4 rounded-2xl bg-[#157046] dark:bg-[#28A76B] text-white flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-white/15 dark:bg-black/10 flex items-center justify-center">
              <Check className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold">Bulk Payment Recorded</span>
              <span className="text-xs opacity-80 tabular-nums">
                Collected ₹{bulkSuccessBanner.total.toLocaleString("en-IN")} across {bulkSuccessBanner.count} students.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBulkSuccessBanner(null)}
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 dark:hover:bg-black/10 opacity-75 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Donezo financial summary cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="emerald-hero-card rounded-[20px] px-5 py-4 text-white shadow-md shadow-[#157046]/15">
          <div className="text-xs font-medium text-white/85 truncate">
            Collected ({formatMonthDisplay(selectedMonth)})
          </div>
          <div className="font-heading text-2xl sm:text-3xl font-bold tracking-tight mt-1.5 tabular-nums truncate">
            ₹{Number(initialSummary.totalCollected || 0).toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-emerald-100/85 mt-1 tabular-nums">
            {initialSummary.paidCount} of {initialSummary.totalStudents} students cleared
          </div>
        </div>

        <div className="bg-surface border border-black/[0.07] dark:border-white/[0.08] rounded-[20px] px-5 py-4">
          <div className="text-xs font-medium text-muted">
            Pending Dues
          </div>
          <div className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-ink mt-1.5 tabular-nums truncate">
            ₹{Number(initialSummary.totalPending || 0).toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-[#157046] dark:text-[#63D699] mt-1 tabular-nums">
            {initialSummary.pendingCount + initialSummary.partiallyPaidCount} students with dues
          </div>
        </div>

        <div className="bg-surface border border-black/[0.07] dark:border-white/[0.08] rounded-[20px] px-5 py-4">
          <div className="text-xs font-medium text-muted">
            Total Billed
          </div>
          <div className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-ink mt-1.5 tabular-nums truncate">
            ₹{Number(initialSummary.totalBilled || 0).toLocaleString("en-IN")}
          </div>
          <div className="text-xs text-muted mt-1">
            Active batch enrollments
          </div>
        </div>
      </section>

      {/* Search and filter controls */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5 sm:gap-3">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search student, parent, phone..."
          className="w-full lg:max-w-xs"
        />

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2.5 flex-wrap">
          <div className="flex items-center p-1 rounded-xl bg-surface border border-black/[0.08] dark:border-white/[0.1] h-9 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={() => setFilterStatus("all")}
              className={`flex-1 sm:flex-initial h-7 px-2.5 sm:px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer text-center tabular-nums ${
                filterStatus === "all"
                  ? "bg-[#157046] dark:bg-[#28A76B] text-white font-semibold"
                  : "text-muted hover:text-ink"
              }`}
            >
              All ({initialEntries.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterStatus("pending")}
              className={`flex-1 sm:flex-initial h-7 px-2.5 sm:px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer text-center tabular-nums ${
                filterStatus === "pending"
                  ? "bg-[#157046] dark:bg-[#28A76B] text-white font-semibold"
                  : "text-muted hover:text-ink"
              }`}
            >
              Pending ({initialSummary.pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterStatus("paid")}
              className={`flex-1 sm:flex-initial h-7 px-2.5 sm:px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer text-center tabular-nums ${
                filterStatus === "paid"
                  ? "bg-[#157046] dark:bg-[#28A76B] text-white font-semibold"
                  : "text-muted hover:text-ink"
              }`}
            >
              Paid ({initialSummary.paidCount})
            </button>
            {initialSummary.partiallyPaidCount > 0 && (
              <button
                type="button"
                onClick={() => setFilterStatus("partially_paid")}
                className={`flex-1 sm:flex-initial h-7 px-2.5 sm:px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer text-center tabular-nums ${
                  filterStatus === "partially_paid"
                    ? "bg-[#157046] dark:bg-[#28A76B] text-white font-semibold"
                    : "text-muted hover:text-ink"
                }`}
              >
                Partial ({initialSummary.partiallyPaidCount})
              </button>
            )}
          </div>

          <BatchFilterDropdown
            batches={batches}
            selectedBatchId={selectedBatchId}
            onChange={setSelectedBatchId}
            allLabel="All batches"
            className="w-full sm:w-auto shrink-0"
          />

          <div className="hidden lg:block shrink-0">
            <ViewModeToggle view={viewMode} onChange={setViewMode} />
          </div>
        </div>
      </div>

      {pendingFilteredEntries.length > 0 && (
        <div className="flex items-center justify-between text-xs text-muted px-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSelectAllPending}
              className="inline-flex items-center gap-1.5 hover:text-ink font-medium cursor-pointer"
            >
              {allPendingSelected ? (
                <CheckSquare className="w-3.5 h-3.5 text-ink" />
              ) : (
                <Square className="w-3.5 h-3.5" />
              )}
              <span>
                {allPendingSelected
                  ? "Deselect all pending"
                  : `Select all pending (${pendingFilteredEntries.length})`}
              </span>
            </button>
            {selectedStudentIds.size > 0 && (
              <span className="tabular-nums">· {selectedStudentIds.size} selected</span>
            )}
          </div>

          {selectedStudentIds.size > 0 && (
            <button
              type="button"
              onClick={clearSelection}
              className="underline hover:text-ink cursor-pointer"
            >
              Clear selection
            </button>
          )}
        </div>
      )}

      {isPending ? (
        <div className="p-16 flex flex-col items-center justify-center gap-3">
          <div className="w-6 h-6 border-2 border-black/20 dark:border-white/20 border-t-black dark:border-t-white rounded-full animate-spin" />
          <span className="text-xs text-muted">Loading fee cycle...</span>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="p-12 text-center flex flex-col items-center justify-center gap-3 bg-surface rounded-[20px] border border-black/[0.07] dark:border-white/[0.08]">
          <CreditCard className="w-7 h-7 text-muted" />
          <h3 className="text-sm font-light text-ink">
            No student fee records found
          </h3>
          <p className="text-xs text-muted max-w-sm">
            {searchQuery || selectedBatchId !== "all" || filterStatus !== "all"
              ? "No students match your active filters or search term."
              : "No active students are currently enrolled in batches for this billing cycle."}
          </p>
        </div>
      ) : (
        <>
          {/* Fee cards (mobile) */}
          <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredEntries.map(renderFeeCard)}
          </div>

          {/* Fee table (desktop) */}
          <div className="hidden lg:block">
            {viewMode === "table" ? (
              <div className="bg-surface border border-black/[0.07] dark:border-white/[0.08] rounded-[20px] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-black/[0.06] dark:border-white/[0.07] bg-subtle/70 text-muted font-medium">
                        <th className="py-3 px-4 w-10 text-center">
                          <button
                            type="button"
                            onClick={toggleSelectAllPending}
                            disabled={pendingFilteredEntries.length === 0}
                            title="Select all pending students"
                            className="inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
                          >
                            {allPendingSelected ? (
                              <CheckSquare className="w-4 h-4 text-ink" />
                            ) : isIndeterminate ? (
                              <div className="w-4 h-4 rounded border border-[#157046]/50 dark:border-[#28A76B]/60 flex items-center justify-center">
                                <div className="w-2 h-0.5 bg-[#157046] dark:bg-[#28A76B]" />
                              </div>
                            ) : (
                              <Square className="w-4 h-4 text-muted" />
                            )}
                          </button>
                        </th>
                        <th className="py-3 px-4">Student</th>
                        <th className="py-3 px-4">Enrolled Batches</th>
                        <th className="py-3 px-4 text-right">Total Fee</th>
                        <th className="py-3 px-4 text-right">Paid</th>
                        <th className="py-3 px-4 text-right">Balance</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                      {filteredEntries.map((entry) => {
                        const isSelected = selectedStudentIds.has(entry.student_id);

                        const cleanPhone = (entry.parent_phone || "").replace(/\D/g, "");
                        const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
                        const monthName = formatMonthDisplay(entry.month);

                        const waReminderLink = waPhone
                          ? `https://wa.me/${waPhone}?text=${encodeURIComponent(
                              `Hi ${entry.parent_name || "Parent"}, this is a gentle tuition fee reminder for ${entry.student_name} for ${monthName}. Balance pending: ₹${entry.balance_remaining}. Thank you! - ${teacherName}`
                            )}`
                          : null;

                        return (
                          <tr
                            key={entry.student_id}
                            className={`transition-colors ${
                              isSelected
                                ? "bg-[#E7F5ED]/70 dark:bg-[#173626]/60"
                                : "hover:bg-subtle/60"
                            }`}
                          >
                            <td className="py-3.5 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => toggleSelectStudent(entry.student_id)}
                                disabled={entry.balance_remaining <= 0}
                                title={entry.balance_remaining > 0 ? "Select student" : "Fee fully paid"}
                                className="inline-flex items-center justify-center cursor-pointer disabled:opacity-30"
                              >
                                {isSelected ? (
                                  <CheckSquare className="w-4 h-4 text-ink" />
                                ) : (
                                  <Square className="w-4 h-4 text-muted" />
                                )}
                              </button>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2.5">
                                <StudentAvatar name={entry.student_name} size="sm" />
                                <div className="flex flex-col">
                                  <span className="font-semibold text-sm text-ink capitalize">
                                    {entry.student_name}
                                  </span>
                                  <span className="text-xs text-muted">
                                    {entry.grade || "Student"}
                                    {entry.parent_name ? ` · ${entry.parent_name}` : ""}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="flex flex-wrap gap-1 max-w-[200px]">
                                {entry.enrolled_batches.length > 0 ? (
                                  entry.enrolled_batches.map((b) => (
                                    <span
                                      key={b.batch_id}
                                      className="px-2 py-0.5 rounded-md bg-subtle text-xs font-medium text-ink"
                                    >
                                      {b.batch_name}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-xs text-[#71717A]">—</span>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-right font-medium text-sm text-ink tabular-nums">
                              ₹{Number(entry.amount_due - entry.discount).toLocaleString("en-IN")}
                            </td>

                            <td className="py-3.5 px-4 text-right text-sm text-muted tabular-nums">
                              ₹{Number(entry.amount_paid).toLocaleString("en-IN")}
                            </td>

                            <td className="py-3.5 px-4 text-right font-semibold text-sm tabular-nums">
                              {entry.balance_remaining > 0 ? (
                                <span className="text-ink">
                                  ₹{Number(entry.balance_remaining).toLocaleString("en-IN")}
                                </span>
                              ) : (
                                <span className="text-muted">₹0</span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 text-center">
                              <StatusBadge status={entry.status} />
                            </td>

                            <td className="py-3.5 px-5 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {entry.balance_remaining > 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => setPaymentModalEntry(entry)}
                                    className="h-7 px-3 rounded-full border border-black/[0.08] dark:border-white/[0.1] bg-surface hover:bg-[#157046] hover:text-white dark:hover:bg-[#28A76B] text-ink text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 shrink-0"
                                  >
                                    <CreditCard className="w-3 h-3" />
                                    <span>Collect</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReceiptModalData({
                                        receiptNumber: entry.latest_receipt_number || `REC-${entry.month.replace("-", "")}-001`,
                                        studentName: entry.student_name,
                                        parentName: entry.parent_name,
                                        parentPhone: entry.parent_phone,
                                        amount: entry.amount_paid,
                                        paymentMethod: entry.last_payment_method || "upi",
                                        paymentDate: entry.last_payment_date || undefined,
                                        month: entry.month,
                                        teacherName,
                                      });
                                    }}
                                    className="h-7 px-2.5 rounded-lg border border-black/[0.08] dark:border-white/[0.1] bg-surface hover:bg-subtle text-xs font-medium text-ink transition-colors cursor-pointer inline-flex items-center gap-1 shrink-0"
                                  >
                                    <Receipt className="w-3 h-3 text-muted" />
                                    <span>Receipt</span>
                                  </button>
                                )}

                                {entry.balance_remaining > 0 && waReminderLink && (
                                  <a
                                    href={waReminderLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="h-7 px-2 rounded-lg border border-black/[0.08] dark:border-white/[0.1] bg-surface hover:bg-subtle text-muted hover:text-ink text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1"
                                    title="Send reminder on WhatsApp"
                                  >
                                    <MessageCircle className="w-3 h-3" />
                                    <span className="hidden xl:inline">Remind</span>
                                  </a>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredEntries.map(renderFeeCard)}
              </div>
            )}
          </div>
        </>
      )}

      {/* Bulk action bar */}
      {selectedStudentIds.size > 0 && (
        <div className="fixed bottom-20 md:bottom-6 inset-x-0 mx-auto max-w-xl z-40 px-3 sm:px-4 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div className="bg-[#157046] dark:bg-[#28A76B] text-white rounded-2xl shadow-2xl p-2.5 px-3.5 sm:p-3 sm:px-5 flex items-center justify-between gap-3 border border-white/10 dark:border-black/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white/15 dark:bg-black/10 hidden sm:flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold leading-tight truncate tabular-nums">
                  {selectedStudentIds.size} student{selectedStudentIds.size === 1 ? "" : "s"} selected
                </span>
                <span className="text-[11px] opacity-80 leading-tight truncate tabular-nums">
                  Pending: ₹{totalSelectedDue.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={clearSelection}
                className="h-8 px-2.5 sm:px-3 rounded-xl text-xs font-medium opacity-75 hover:opacity-100 hover:bg-white/10 dark:hover:bg-black/10 transition-colors cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setIsBulkModalOpen(true)}
                disabled={totalSelectedDue <= 0}
                className="h-8 px-4 rounded-full bg-white text-[#115E3A] text-xs font-semibold hover:bg-emerald-50 transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5 whitespace-nowrap tabular-nums"
              >
                <CreditCard className="w-3.5 h-3.5 shrink-0" />
                <span className="sm:hidden">Collect all</span>
                <span className="hidden sm:inline">Collect all (₹{totalSelectedDue.toLocaleString("en-IN")})</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <RecordPaymentModal
        entry={paymentModalEntry}
        isOpen={Boolean(paymentModalEntry)}
        onClose={() => setPaymentModalEntry(null)}
        onSuccess={handleSinglePaymentSuccess}
      />

      <BulkPaymentModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        selectedEntries={selectedEntriesList}
        onSuccess={handleBulkPaymentSuccess}
      />

      <ReceiptModal
        isOpen={Boolean(receiptModalData)}
        onClose={() => setReceiptModalData(null)}
        receiptData={receiptModalData}
      />
    </div>
  );
}
