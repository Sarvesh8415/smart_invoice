-- Fix infinite recursion in users RLS policies
-- ⚠️  ONLY run this AFTER 001_schema.sql succeeded.
--     If you see "relation public.users does not exist", run 001_schema.sql first.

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
DROP POLICY IF EXISTS "Admins can read all profiles" ON public.users;
CREATE POLICY "Admins can read all profiles"
  ON public.users FOR SELECT
  USING (public.is_admin());

-- Invoices policies (use helper to avoid recursion)
DROP POLICY IF EXISTS "Admins can read all invoices" ON public.invoices;
CREATE POLICY "Admins can read all invoices"
  ON public.invoices FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update any invoice" ON public.invoices;
CREATE POLICY "Admins can update any invoice"
  ON public.invoices FOR UPDATE
  USING (public.is_admin());
