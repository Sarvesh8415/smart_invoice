import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle, XCircle } from "lucide-react";

interface AlertProps {
  type?: "error" | "success" | "info";
  message: string;
  className?: string;
}

const styles = {
  error: "bg-red-50 text-red-800 border-red-200",
  success: "bg-emerald-50 text-emerald-800 border-emerald-200",
  info: "bg-brand-50 text-brand-800 border-brand-200",
};

const icons = {
  error: XCircle,
  success: CheckCircle,
  info: AlertCircle,
};

export function Alert({ type = "info", message, className }: AlertProps) {
  const Icon = icons[type];
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg border px-4 py-3 text-sm",
        styles[type],
        className
      )}
      role="alert"
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
