import { type ClassValue, clsx } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function computeStats(invoices: { amount: number; status: string }[]) {
  return {
    totalCount: invoices.length,
    totalAmount: invoices.reduce((sum, inv) => sum + Number(inv.amount), 0),
    submitted: invoices.filter((i) => i.status === "Submitted").length,
    pending: invoices.filter((i) => i.status === "Pending").length,
    approved: invoices.filter((i) => i.status === "Approved").length,
    rejected: invoices.filter((i) => i.status === "Rejected").length,
  };
}
