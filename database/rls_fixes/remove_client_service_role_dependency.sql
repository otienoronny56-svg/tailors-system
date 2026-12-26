-- Migration: Eliminate client-side serviceRoleKey dependency & close active privilege-escalation holes
-- HARDENED, recursion-free (all self-referential checks go through SECURITY DEFINER helpers).

-- 0. SECURITY DEFINER helpers (with locked search_path = public) so policies on user_profiles NEVER hit 42P17 recursion
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_user_status()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT status FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_user_org_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT organization_id FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_user_shop_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT shop_id FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.org_has_any_profile(org_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_profiles WHERE organization_id = org_uuid);
$$;

-- Fix existing helper missing search_path
CREATE OR REPLACE FUNCTION public.get_my_org_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT organization_id FROM public.user_profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- 1. CRITICAL: Enable RLS on public.shops (13 policies existed, but RLS was OFF!)
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

-- 2. CRITICAL: Lock down user_profiles INSERT — drop legacy unrestricted policy AND new name
DROP POLICY IF EXISTS "Users Insert Own Profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.user_profiles;
CREATE POLICY "Users can insert own profile"
ON public.user_profiles FOR INSERT TO authenticated
WITH CHECK (
    auth.uid() = id
    AND (
        (role = 'client' AND COALESCE(status, 'Active') = 'Active' AND organization_id IS NULL AND shop_id IS NULL)
        OR (
            role = 'owner'
            AND status = 'Pending'
            AND (organization_id IS NULL OR NOT public.org_has_any_profile(organization_id))
        )
    )
);

-- 3. Lock down user_profiles self-update: prevent self-escalation of role, status, organization_id, or shop_id
DROP POLICY IF EXISTS "Users can update own profile" ON public.user_profiles;
CREATE POLICY "Users can update own profile"
ON public.user_profiles FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (
    auth.uid() = id
    AND role IS NOT DISTINCT FROM public.current_user_role()
    AND status IS NOT DISTINCT FROM public.current_user_status()
    AND organization_id IS NOT DISTINCT FROM public.current_user_org_id()
    AND shop_id IS NOT DISTINCT FROM public.current_user_shop_id()
);

-- 4. Drop recursive legacy superadmin policy & ensure clean non-recursive superadmin policy
DROP POLICY IF EXISTS "Superadmins can update any profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Superadmin manages all profiles" ON public.user_profiles;
CREATE POLICY "Superadmin manages all profiles"
ON public.user_profiles FOR ALL TO authenticated
USING (public.current_user_role() = 'superadmin')
WITH CHECK (public.current_user_role() = 'superadmin');

-- 5. Tighten Owner profile policies so owners can NEVER create/promote superadmin or admin users
DROP POLICY IF EXISTS "Owner Insert Profiles" ON public.user_profiles;
CREATE POLICY "Owner Insert Profiles"
ON public.user_profiles FOR INSERT TO authenticated
WITH CHECK (
    public.current_user_role() = 'owner'
    AND organization_id = public.current_user_org_id()
    AND role NOT IN ('superadmin', 'admin')
);

DROP POLICY IF EXISTS "Owner Update Profiles" ON public.user_profiles;
CREATE POLICY "Owner Update Profiles"
ON public.user_profiles FOR UPDATE TO authenticated
USING (
    public.current_user_role() = 'owner'
    AND organization_id = public.current_user_org_id()
)
WITH CHECK (
    public.current_user_role() = 'owner'
    AND organization_id = public.current_user_org_id()
    AND role NOT IN ('superadmin', 'admin')
);

-- 6. Prevent anonymous internet scraping of user emails/phones/roles while preserving blog author full_name joins
REVOKE SELECT ON public.user_profiles FROM anon;
GRANT SELECT (id, full_name) ON public.user_profiles TO anon;

-- 7. Superadmin reads all organizations + safe signup insert on organizations & shops
DROP POLICY IF EXISTS "Superadmin reads all organizations" ON public.organizations;
CREATE POLICY "Superadmin reads all organizations"
ON public.organizations FOR SELECT TO authenticated
USING (public.current_user_role() = 'superadmin');

DROP POLICY IF EXISTS "Authenticated can create own org on signup" ON public.organizations;
CREATE POLICY "Authenticated can create own org on signup"
ON public.organizations FOR INSERT TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated can create own shop on signup" ON public.shops;
CREATE POLICY "Authenticated can create own shop on signup"
ON public.shops FOR INSERT TO authenticated
WITH CHECK (
    organization_id IS NOT NULL
    AND (
        organization_id = public.current_user_org_id()
        OR NOT public.org_has_any_profile(organization_id)
    )
);

-- 8. Allow authenticated participants / shop staff to delete their own messages & inquiries
DROP POLICY IF EXISTS "Participants can delete own messages" ON public.messages;
CREATE POLICY "Participants can delete own messages"
ON public.messages FOR DELETE TO authenticated
USING (
    auth.uid() = sender_id
    OR auth.uid() = recipient_id
    OR EXISTS (
        SELECT 1 FROM public.marketplace_inquiries i
        JOIN public.shops s ON s.id = i.shop_id
        WHERE i.id = messages.inquiry_id
          AND s.organization_id = public.current_user_org_id()
          AND public.current_user_role() IN ('owner', 'manager')
    )
);

DROP POLICY IF EXISTS "Participants can delete own inquiries" ON public.marketplace_inquiries;
CREATE POLICY "Participants can delete own inquiries"
ON public.marketplace_inquiries FOR DELETE TO authenticated
USING (
    LOWER(client_email) = LOWER(auth.jwt() ->> 'email')
    OR EXISTS (
        SELECT 1 FROM public.shops s
        WHERE s.id = marketplace_inquiries.shop_id
          AND s.organization_id = public.current_user_org_id()
          AND public.current_user_role() IN ('owner', 'manager')
    )
);

-- 9. Enterprise contracts & batches access for superadmins/admins/owners/managers
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'enterprise_contracts') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Superadmins manage enterprise_contracts" ON public.enterprise_contracts';
    EXECUTE 'CREATE POLICY "Superadmins manage enterprise_contracts" ON public.enterprise_contracts FOR ALL TO authenticated USING (public.current_user_role() IN (''superadmin'', ''admin''))';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'enterprise_batches') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Managers and admins access enterprise_batches" ON public.enterprise_batches';
    EXECUTE 'CREATE POLICY "Managers and admins access enterprise_batches" ON public.enterprise_batches FOR ALL TO authenticated USING (public.current_user_role() IN (''superadmin'', ''admin'', ''owner'', ''manager''))';
  END IF;
END $$;

-- 10. Remove legacy 'execute_sql' backdoor RPC if it ever existed
DROP FUNCTION IF EXISTS public.execute_sql(text);
