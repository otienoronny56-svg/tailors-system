-- ====================================================================
-- 🏢 ENTERPRISE CORPORATE UNIFORMS & DISTRIBUTED MANUFACTURING SCHEMA
-- Platform: Stitch & Styles Kenya
-- Description: Master B2B contracts, factory hub capacity ledger,
--              smart micro-batch slicing, QA audit checkpoints & escrow payouts.
-- ====================================================================

-- 1. MASTER CORPORATE CONTRACTS TABLE
CREATE TABLE IF NOT EXISTS public.corporate_contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_name TEXT NOT NULL,
    contact_person TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    industry TEXT NOT NULL DEFAULT 'Corporate',
    title TEXT NOT NULL,
    description TEXT,
    total_units INTEGER NOT NULL DEFAULT 100,
    client_unit_rate NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    hub_unit_rate NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    gross_contract_value NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    platform_margin_rate NUMERIC(5, 2) DEFAULT 25.00, -- 20% to 30% take-rate
    platform_margin_amount NUMERIC(14, 2) DEFAULT 0.00,
    target_delivery_date DATE,
    fabric_spec_code TEXT,
    cad_techpack_url TEXT,
    sample_approved_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'quoting' CHECK (status IN ('quoting', 'sample_pending', 'sample_approved', 'batching', 'in_production', 'delivered', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. MANUFACTURING HUB CAPACITY & VERIFICATION TABLE
CREATE TABLE IF NOT EXISTS public.tailor_hub_capacities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shop_id UUID REFERENCES public.shops(id) ON DELETE SET NULL,
    workshop_name TEXT NOT NULL,
    manager_name TEXT NOT NULL,
    county TEXT NOT NULL DEFAULT 'Nairobi',
    town TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    industrial_machine_count INTEGER NOT NULL DEFAULT 5,
    straight_stitch_count INTEGER DEFAULT 3,
    overlock_count INTEGER DEFAULT 1,
    button_machine_count INTEGER DEFAULT 1,
    fusing_station_count INTEGER DEFAULT 1,
    cutting_table_feet INTEGER DEFAULT 10,
    active_tailor_count INTEGER NOT NULL DEFAULT 4,
    weekly_capacity_units INTEGER NOT NULL DEFAULT 200,
    specializations TEXT[] DEFAULT '{}',
    reference_code TEXT UNIQUE,
    capacity_tier TEXT DEFAULT 'tier_1' CHECK (capacity_tier IN ('tier_1', 'tier_2', 'tier_3', 'tier_4')),
    status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_verification', 'audit_scheduled', 'verified', 'suspended', 'rejected')),
    verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES auth.users(id),
    rating NUMERIC(3, 2) DEFAULT 5.00,
    completed_batches_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. SLICED MICRO-BATCHES DISPATCH TABLE
CREATE TABLE IF NOT EXISTS public.corporate_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_code TEXT UNIQUE NOT NULL, -- e.g. #BATCH-SRN-01
    contract_id UUID NOT NULL REFERENCES public.corporate_contracts(id) ON DELETE CASCADE,
    assigned_hub_id UUID REFERENCES public.tailor_hub_capacities(id) ON DELETE SET NULL,
    garment_title TEXT NOT NULL,
    units_count INTEGER NOT NULL DEFAULT 500,
    hub_unit_payout NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    total_hub_payout NUMERIC(14, 2) NOT NULL DEFAULT 0.00,
    fabric_roll_code TEXT,
    fabric_dispatched_at TIMESTAMPTZ,
    fabric_received_at TIMESTAMPTZ,
    production_deadline DATE NOT NULL,
    progress_percentage INTEGER DEFAULT 0,
    completed_units INTEGER DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'claimed', 'fabric_dispatched', 'in_production', 'qa_pending', 'qa_passed', 'delivered', 'paid')),
    payout_status TEXT DEFAULT 'pending' CHECK (payout_status IN ('pending', 'escrow_locked', 'partial_released', 'fully_paid')),
    claimed_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. BATCH QA AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.batch_qa_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID NOT NULL REFERENCES public.corporate_batches(id) ON DELETE CASCADE,
    auditor_id UUID REFERENCES auth.users(id),
    auditor_name TEXT NOT NULL,
    stage TEXT NOT NULL CHECK (stage IN ('cutting_audit', 'in_line_stitching', 'final_packaging', 'delivery_inspection')),
    stitch_density_spi INTEGER DEFAULT 11, -- Standard: 10-12 SPI
    seam_tolerance_result TEXT DEFAULT 'pass' CHECK (seam_tolerance_result IN ('pass', 'warning', 'fail')),
    branding_alignment_result TEXT DEFAULT 'pass' CHECK (branding_alignment_result IN ('pass', 'warning', 'fail')),
    overall_verdict TEXT NOT NULL CHECK (overall_verdict IN ('passed', 'conditional_pass', 'failed_rework_required')),
    notes TEXT,
    inspected_at TIMESTAMPTZ DEFAULT now()
);

-- ====================================================================
-- 🔒 ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

ALTER TABLE public.corporate_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tailor_hub_capacities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.corporate_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batch_qa_logs ENABLE ROW LEVEL SECURITY;

-- Corporate Contracts: Public can insert RFQs, Superadmins manage all
CREATE POLICY "Public can submit corporate RFQs" 
ON public.corporate_contracts FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Superadmins have full access to corporate_contracts" 
ON public.corporate_contracts FOR ALL 
USING (
    EXISTS (
        SELECT 1 FROM public.user_profiles 
        WHERE user_profiles.id = auth.uid() AND user_profiles.role = 'superadmin'
    )
);

-- Tailor Hub Capacities: Public & Tailors can apply, Superadmins manage, Managers view own
CREATE POLICY "Public & Tailors can submit hub applications" 
ON public.tailor_hub_capacities FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Managers can view own hub capacity profile" 
ON public.tailor_hub_capacities FOR SELECT 
USING (
    shop_id IN (
        SELECT shop_id FROM public.user_profiles WHERE id = auth.uid()
    )
    OR EXISTS (
        SELECT 1 FROM public.user_profiles 
        WHERE user_profiles.id = auth.uid() AND user_profiles.role = 'superadmin'
    )
);

CREATE POLICY "Superadmins manage all hub capacities" 
ON public.tailor_hub_capacities FOR ALL 
USING (
    EXISTS (
        SELECT 1 FROM public.user_profiles 
        WHERE user_profiles.id = auth.uid() AND user_profiles.role = 'superadmin'
    )
);

-- Corporate Batches: Verified Hubs can view open/claimed batches, Superadmins manage all
CREATE POLICY "Verified hubs can view open and assigned batches" 
ON public.corporate_batches FOR SELECT 
USING (
    status = 'open' 
    OR assigned_hub_id IN (
        SELECT id FROM public.tailor_hub_capacities 
        WHERE shop_id IN (
            SELECT shop_id FROM public.user_profiles WHERE id = auth.uid()
        )
    )
    OR EXISTS (
        SELECT 1 FROM public.user_profiles 
        WHERE user_profiles.id = auth.uid() AND user_profiles.role = 'superadmin'
    )
);

CREATE POLICY "Hubs can claim open batches" 
ON public.corporate_batches FOR UPDATE 
USING (
    status = 'open' 
    OR assigned_hub_id IN (
        SELECT id FROM public.tailor_hub_capacities 
        WHERE shop_id IN (
            SELECT shop_id FROM public.user_profiles WHERE id = auth.uid()
        )
    )
);

CREATE POLICY "Superadmins manage all corporate batches" 
ON public.corporate_batches FOR ALL 
USING (
    EXISTS (
        SELECT 1 FROM public.user_profiles 
        WHERE user_profiles.id = auth.uid() AND user_profiles.role = 'superadmin'
    )
);

-- Batch QA Logs: Viewable by assigned hubs, manageable by Superadmins & QA Leads
CREATE POLICY "Superadmins & QA Leads manage QA logs" 
ON public.batch_qa_logs FOR ALL 
USING (
    EXISTS (
        SELECT 1 FROM public.user_profiles 
        WHERE user_profiles.id = auth.uid() AND user_profiles.role = 'superadmin'
    )
);

CREATE POLICY "Hubs can view QA logs for their batches" 
ON public.batch_qa_logs FOR SELECT 
USING (
    batch_id IN (
        SELECT id FROM public.corporate_batches 
        WHERE assigned_hub_id IN (
            SELECT id FROM public.tailor_hub_capacities 
            WHERE shop_id IN (
                SELECT shop_id FROM public.user_profiles WHERE id = auth.uid()
            )
        )
    )
);

-- Auto-update timestamps trigger
CREATE OR REPLACE FUNCTION update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_corporate_contracts_time ON public.corporate_contracts;
CREATE TRIGGER trg_update_corporate_contracts_time
BEFORE UPDATE ON public.corporate_contracts
FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

DROP TRIGGER IF EXISTS trg_update_tailor_hub_capacities_time ON public.tailor_hub_capacities;
CREATE TRIGGER trg_update_tailor_hub_capacities_time
BEFORE UPDATE ON public.tailor_hub_capacities
FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

DROP TRIGGER IF EXISTS trg_update_corporate_batches_time ON public.corporate_batches;
CREATE TRIGGER trg_update_corporate_batches_time
BEFORE UPDATE ON public.corporate_batches
FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();
