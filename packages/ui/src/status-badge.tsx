import React from "react";
import { Check, X, Clock, Calendar } from "lucide-react";

export type StatusType =
  | "paid"
  | "pending"
  | "partially_paid"
  | "overdue"
  | "present"
  | "absent"
  | "late"
  | "holiday"
  | "recorded";

interface StatusBadgeProps {
  status: StatusType;
  label?: string;
  className?: string;
}

export function StatusBadge({
  status,
  label,
  className = "",
}: StatusBadgeProps) {
  switch (status) {
    case "paid":
      return (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#E6F5EC] dark:bg-[#143624] text-[#146C43] dark:text-[#63D699] border border-[#157046]/15 dark:border-[#28A76B]/25 ${className}`}
        >
          <Check className="w-3 h-3" />
          <span>{label || "Paid"}</span>
        </span>
      );

    case "partially_paid":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FEF5E6] dark:bg-[#2F2411] text-[#B4690E] dark:text-[#F6B856] border border-[#D97706]/15 dark:border-[#F59E0B]/25 ${className}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] dark:bg-[#F6B856]" />
          <span>{label || "Partial"}</span>
        </span>
      );

    case "pending":
    case "overdue":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FDECEC] dark:bg-[#32181A] text-[#C43434] dark:text-[#F88383] border border-[#DC2626]/15 dark:border-[#EF4444]/25 ${className}`}
        >
          <span>{label || "Pending"}</span>
        </span>
      );

    case "recorded":
      return (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#E6F5EC] dark:bg-[#143624] text-[#146C43] dark:text-[#63D699] border border-[#157046]/15 dark:border-[#28A76B]/25 ${className}`}
        >
          <Check className="w-3 h-3" />
          <span>{label || "Recorded"}</span>
        </span>
      );

    case "present":
      return (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#E6F5EC] dark:bg-[#143624] text-[#146C43] dark:text-[#63D699] border border-[#157046]/15 dark:border-[#28A76B]/25 ${className}`}
        >
          <Check className="w-3 h-3" />
          <span>{label || "Present"}</span>
        </span>
      );

    case "absent":
      return (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FDECEC] dark:bg-[#32181A] text-[#C43434] dark:text-[#F88383] border border-[#DC2626]/15 dark:border-[#EF4444]/25 ${className}`}
        >
          <X className="w-3 h-3" />
          <span>{label || "Absent"}</span>
        </span>
      );

    case "late":
      return (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FEF5E6] dark:bg-[#2F2411] text-[#B4690E] dark:text-[#F6B856] border border-[#D97706]/15 dark:border-[#F59E0B]/25 ${className}`}
        >
          <Clock className="w-3 h-3" />
          <span>{label || "Late"}</span>
        </span>
      );

    case "holiday":
      return (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-subtle text-muted border border-black/[0.08] dark:border-white/[0.1] ${className}`}
        >
          <Calendar className="w-3 h-3" />
          <span>{label || "Holiday"}</span>
        </span>
      );

    default:
      return null;
  }
}
