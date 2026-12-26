-- Schema for Stitch & Styles Kenya Corporate, Protective Wear, PPE & Branded Merch Catalog + RFQ Inbox

CREATE TABLE IF NOT EXISTS public.corporate_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('work_uniforms', 'protective_wear', 'ppe_safety', 'branded_merch')),
    subcategory TEXT NOT NULL DEFAULT 'General',
    fulfillment TEXT NOT NULL DEFAULT 'direct' CHECK (fulfillment IN ('direct', 'custom_hubs')),
    price_unit INT NOT NULL DEFAULT 0,
    price_10plus INT,
    price_50plus INT,
    price_compare INT,
    moq INT NOT NULL DEFAULT 1,
    lead_time TEXT DEFAULT '3-7 days',
    description TEXT DEFAULT '',
    specs TEXT DEFAULT '',
    image_url TEXT NOT NULL,
    badge TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    sort_order INT NOT NULL DEFAULT 100,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.corporate_rfq_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_code TEXT NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    company_name TEXT NOT NULL,
    contact_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    county TEXT DEFAULT 'Nairobi',
    needed_by DATE,
    notes TEXT DEFAULT '',
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    estimated_total INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'quoted', 'in_production', 'completed', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.corporate_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.corporate_rfq_requests ENABLE ROW LEVEL SECURITY;

-- Public can browse active catalog items; only superadmin manages catalog
DROP POLICY IF EXISTS "Public read active corporate_products" ON public.corporate_products;
CREATE POLICY "Public read active corporate_products"
ON public.corporate_products FOR SELECT TO anon, authenticated
USING (is_active = true);

DROP POLICY IF EXISTS "Superadmin manages corporate_products" ON public.corporate_products;
CREATE POLICY "Superadmin manages corporate_products"
ON public.corporate_products FOR ALL TO authenticated
USING (public.current_user_role() = 'superadmin')
WITH CHECK (public.current_user_role() = 'superadmin');

-- Anyone (company guest or logged-in user) can submit a quote/order request; ONLY superadmin can read/manage them (protects client emails!)
DROP POLICY IF EXISTS "Public submit corporate_rfq_requests" ON public.corporate_rfq_requests;
CREATE POLICY "Public submit corporate_rfq_requests"
ON public.corporate_rfq_requests FOR INSERT TO anon, authenticated
WITH CHECK (
    company_name <> ''
    AND contact_name <> ''
    AND email <> ''
    AND phone <> ''
    AND status = 'new'
);

DROP POLICY IF EXISTS "Superadmin manages corporate_rfq_requests" ON public.corporate_rfq_requests;
CREATE POLICY "Superadmin manages corporate_rfq_requests"
ON public.corporate_rfq_requests FOR ALL TO authenticated
USING (public.current_user_role() = 'superadmin')
WITH CHECK (public.current_user_role() = 'superadmin');
