-- Optional sent-email log table for Superadmin Communications Hub
CREATE TABLE IF NOT EXISTS public.admin_email_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sent_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    subject TEXT NOT NULL,
    body_html TEXT NOT NULL DEFAULT '',
    cta_label TEXT,
    cta_url TEXT,
    audience_label TEXT DEFAULT 'Custom',
    template_name TEXT DEFAULT 'Custom',
    recipient_count INT NOT NULL DEFAULT 0,
    recipients_preview JSONB NOT NULL DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'sent',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_email_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Superadmin manages admin_email_logs" ON public.admin_email_logs;
CREATE POLICY "Superadmin manages admin_email_logs"
ON public.admin_email_logs FOR ALL TO authenticated
USING (public.current_user_role() = 'superadmin')
WITH CHECK (public.current_user_role() = 'superadmin');
