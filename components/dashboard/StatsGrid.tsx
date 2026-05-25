"use client";

import { InvoiceStats } from "@/lib/types";
import { StatCard } from "@/components/ui/StatCard";
import {
  FileText,
  DollarSign,
  Send,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

interface StatsGridProps {
  stats: InvoiceStats;
  showStatusBreakdown?: boolean;
}

export function StatsGrid({ stats, showStatusBreakdown = true }: StatsGridProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          title="Total invoices"
          value={stats.totalCount}
          icon={FileText}
          variant="default"
        />
        <StatCard
          title="Total amount"
          value={stats.totalAmount}
          icon={DollarSign}
          variant="default"
          isCurrency
        />
      </div>
      {showStatusBreakdown && (
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Submitted"
            value={stats.submitted}
            icon={Send}
            variant="submitted"
          />
          <StatCard
            title="Pending"
            value={stats.pending}
            icon={Clock}
            variant="pending"
          />
          <StatCard
            title="Approved"
            value={stats.approved}
            icon={CheckCircle}
            variant="approved"
          />
          <StatCard
            title="Rejected"
            value={stats.rejected}
            icon={XCircle}
            variant="rejected"
          />
        </div>
      )}
    </div>
  );
}
