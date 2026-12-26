-- Supabase schema for Admin-Managed Corporate Uniform Lookbook
-- Allows uploading real uniform batches sewn by verified Nairobi hubs directly from Admin Portal.

CREATE TABLE IF NOT EXISTS public.corporate_lookbook (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    tag TEXT NOT NULL DEFAULT 'Corporate Wear',
    cat TEXT NOT NULL DEFAULT 'corporate' CHECK (cat IN ('corporate', 'hospitality', 'security', 'medical', 'schools', 'industrial', 'atelier')),
    sector TEXT NOT NULL DEFAULT 'Corporate',
    description TEXT DEFAULT '',
    specs TEXT DEFAULT '10-12 SPI • 72h Master Sample • Verified Nairobi Hubs',
    span TEXT DEFAULT 'span-4' CHECK (span IN ('span-3', 'span-4', 'span-5', 'span-6')),
    shape TEXT DEFAULT 'rounded' CHECK (shape IN ('rounded', 'arch', 'pill')),
    images JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order INT NOT NULL DEFAULT 100,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.corporate_lookbook ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active corporate lookbook" ON public.corporate_lookbook;
CREATE POLICY "Public read active corporate lookbook"
ON public.corporate_lookbook FOR SELECT TO anon, authenticated
USING (is_active = true);

DROP POLICY IF EXISTS "Admins manage corporate lookbook" ON public.corporate_lookbook;
CREATE POLICY "Admins manage corporate lookbook"
ON public.corporate_lookbook FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.user_profiles p
        WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'owner')
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.user_profiles p
        WHERE p.id = auth.uid() AND p.role IN ('superadmin', 'admin', 'owner')
    )
);
