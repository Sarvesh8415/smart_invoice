import { InvoiceStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const statusStyles: Record<InvoiceStatus, string> = {
  Submitted: "bg-slate-100 text-slate-700 ring-slate-600/20",
  Pending: "bg-amber-100 text-amber-800 ring-amber-600/20",
  Approved: "bg-emerald-100 text-emerald-800 ring-emerald-600/20",
  Rejected: "bg-red-100 text-red-800 ring-red-600/20",
};

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        statusStyles[status]
      )}
    >
      {status}
    </span>
  );
}
