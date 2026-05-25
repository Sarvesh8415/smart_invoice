"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Alert } from "@/components/ui/Alert";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

interface InvoiceFormProps {
  vendorId: string;
  onSuccess?: () => void;
}

export function InvoiceForm({ vendorId, onSuccess }: InvoiceFormProps) {
  const supabase = createClient();
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount < 0) {
      setError("Please enter a valid amount");
      setLoading(false);
      return;
    }

    const { error: insertError } = await supabase.from("invoices").insert({
      vendor_id: vendorId,
      invoice_number: invoiceNumber,
      invoice_date: invoiceDate,
      amount: parsedAmount,
      description: description || null,
      status: "Submitted",
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setInvoiceNumber("");
    setAmount("");
    setDescription("");
    setInvoiceDate(new Date().toISOString().split("T")[0]);
    setLoading(false);
    onSuccess?.();

    setTimeout(() => setSuccess(false), 3000);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>New invoice</CardTitle>
        <p className="text-sm text-slate-500">
          Submit an invoice for admin review
        </p>
      </CardHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert type="error" message={error} />}
        {success && (
          <Alert type="success" message="Invoice submitted successfully!" />
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            id="invoiceNumber"
            label="Invoice number"
            placeholder="INV-2024-001"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
            required
          />
          <Input
            id="invoiceDate"
            label="Invoice date"
            type="date"
            value={invoiceDate}
            onChange={(e) => setInvoiceDate(e.target.value)}
            required
          />
        </div>
        <Input
          id="amount"
          label="Amount (USD)"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <Textarea
          id="description"
          label="Description"
          placeholder="Brief description of goods or services..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <Button type="submit" loading={loading}>
          Submit invoice
        </Button>
      </form>
    </Card>
  );
}
