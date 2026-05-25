import { LoginForm } from "@/components/auth/LoginForm";
import { FileText } from "lucide-react";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-50 via-brand-50/30 to-slate-100 px-4 py-12">
      <div className="mb-8 flex flex-col items-center gap-3 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg shadow-brand-600/25">
          <FileText className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Smart Invoice Management
        </h1>
        <p className="max-w-sm text-sm text-slate-500">
          Secure invoice tracking for administrators and vendors
        </p>
      </div>
      <LoginForm />
    </main>
  );
}
