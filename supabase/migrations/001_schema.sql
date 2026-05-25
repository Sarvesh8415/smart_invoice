-- Smart Invoice Management System — FULL DATABASE SETUP
-- Run this FIRST in Supabase SQL Editor (Dashboard → SQL → New query)
-- Do NOT run 002_fix_rls_recursion.sql until this completes successfully.
-- (001 already includes the RLS fix — 002 is only for older installs.)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users profile table (linked to auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  role TEXT NOT NULL CHECK (role IN ('admin', 'vendor')) DEFAULT 'vendor',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Invoices table
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id TEXT NOT NULL UNIQUE DEFAULT uuid_generate_v4()::TEXT,
  vendor_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  invoice_number TEXT NOT NULL,
  invoice_date DATE NOT NULL,
  amount DECIMAL(12, 2) NOT NULL CHECK (amount >= 0),
  description TEXT,
  status TEXT NOT NULL DEFAULT 'Submitted'
    CHECK (status IN ('Submitted', 'Pending', 'Approved', 'Rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_invoices_vendor_id ON public.invoices(vendor_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON public.invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_created_at ON public.invoices(created_at DESC);

-- Required for Realtime filtered subscriptions (vendor-specific updates)
ALTER TABLE public.invoices REPLICA IDENTITY FULL;

-- Auto-create vendor profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'vendor'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- SECURITY DEFINER helper avoids infinite recursion when checking admin role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Users policies
DROP POLICY IF EXISTS "Users can read own profile" ON public.users;
CREATE POLICY "Users can read own profile"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Admins can read all profiles" ON public.users;
CREATE POLICY "Admins can read all profiles"
  ON public.users FOR SELECT
  USING (public.is_admin());

-- Invoices policies
DROP POLICY IF EXISTS "Vendors can read own invoices" ON public.invoices;
CREATE POLICY "Vendors can read own invoices"
  ON public.invoices FOR SELECT
  USING (vendor_id = auth.uid());

DROP POLICY IF EXISTS "Admins can read all invoices" ON public.invoices;
CREATE POLICY "Admins can read all invoices"
  ON public.invoices FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Vendors can insert own invoices" ON public.invoices;
CREATE POLICY "Vendors can insert own invoices"
  ON public.invoices FOR INSERT
  WITH CHECK (vendor_id = auth.uid());

DROP POLICY IF EXISTS "Admins can update any invoice" ON public.invoices;
CREATE POLICY "Admins can update any invoice"
  ON public.invoices FOR UPDATE
  USING (public.is_admin());

-- Enable Realtime for instant status updates (ignore if already added)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.invoices;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ============================================================
-- CREATE THE SINGLE ADMIN (run AFTER creating auth user in Dashboard)
-- ============================================================
-- 1. Go to Authentication → Users → Add user (email + password)
-- 2. Copy the user's UUID from the users list
-- 3. Run (replace placeholders):
--
-- INSERT INTO public.users (id, email, full_name, role)
-- VALUES ('ADMIN-UUID-HERE', 'admin@example.com', 'System Admin', 'admin')
-- ON CONFLICT (id) DO UPDATE SET role = 'admin';
--
-- If trigger already inserted as vendor, use UPDATE instead:
-- UPDATE public.users SET role = 'admin', full_name = 'System Admin'
-- WHERE id = 'ADMIN-UUID-HERE';
