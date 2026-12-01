"use client";

import React from "react";
import { Filter, ChevronDown } from "lucide-react";

interface BatchOption {
  id: string;
  name: string;
}

interface BatchFilterDropdownProps {
  batches: BatchOption[];
  selectedBatchId: string;
  onChange: (batchId: string) => void;
  allLabel?: string;
  className?: string;
}

export function BatchFilterDropdown({
  batches,
  selectedBatchId,
  onChange,
  allLabel = "All batches",
  className = "",
}: BatchFilterDropdownProps) {
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <Filter className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
      <select
        value={selectedBatchId}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Filter by Batch"
        className="h-9 w-full max-w-full pl-9 pr-8 bg-surface border border-black/[0.08] dark:border-white/[0.1] rounded-full text-xs font-medium text-ink appearance-none cursor-pointer outline-none focus:border-[#157046] dark:focus:border-[#28A76B] transition-colors truncate"
      >
        <option value="all">{allLabel}</option>
        {batches.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
      <ChevronDown className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
    </div>
  );
}
