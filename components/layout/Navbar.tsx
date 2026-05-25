"use client";

import { createClient } from "@/lib/supabase/client";
import { UserRole } from "@/lib/types";
import { FileText, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";

interface NavbarProps {
  role: UserRole;
  userName?: string | null;
}

export function Navbar({ role, userName }: NavbarProps) {
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-slate-900 sm:text-base">
              Smart Invoice
            </h1>
            <p className="text-xs text-slate-500 capitalize">{role} Portal</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {userName && (
            <span className="hidden text-sm text-slate-600 sm:block">
              {userName}
            </span>
          )}
          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
