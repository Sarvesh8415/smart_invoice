export type UserRole = "admin" | "vendor";

export type InvoiceStatus =
  | "Submitted"
  | "Pending"
  | "Approved"
  | "Rejected";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  created_at: string;
}

export interface Invoice {
  id: string;
  invoice_id: string;
  vendor_id: string;
  invoice_number: string;
  invoice_date: string;
  amount: number;
  description: string | null;
  status: InvoiceStatus;
  created_at: string;
  vendor?: {
    full_name: string | null;
    email: string;
  };
}

export interface InvoiceStats {
  totalCount: number;
  totalAmount: number;
  submitted: number;
  pending: number;
  approved: number;
  rejected: number;
}
