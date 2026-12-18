-- Website Contact & Inquiry Submissions Table
CREATE TABLE IF NOT EXISTS public.contact_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 200),
  email TEXT NOT NULL CHECK (char_length(trim(email)) BETWEEN 3 AND 320),
  subject TEXT CHECK (subject IS NULL OR char_length(subject) <= 300),
  message TEXT NOT NULL CHECK (char_length(trim(message)) BETWEEN 1 AND 5000),
  source_page TEXT NOT NULL DEFAULT '/contact' CHECK (char_length(source_page) <= 200),
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED')),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_inquiries_created_at ON public.contact_inquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_inquiries_status ON public.contact_inquiries (status);
CREATE INDEX IF NOT EXISTS idx_contact_inquiries_user_id ON public.contact_inquiries (user_id);

ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

-- Public visitors and signed-in users can submit inquiries, but cannot read/edit/delete others' inquiries.
REVOKE ALL ON TABLE public.contact_inquiries FROM PUBLIC, anon, authenticated;
GRANT INSERT ON TABLE public.contact_inquiries TO anon, authenticated;

CREATE POLICY "Allow public inquiry submission" ON public.contact_inquiries
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'NEW'
    AND char_length(trim(name)) >= 1
    AND char_length(trim(email)) >= 3
    AND char_length(trim(message)) >= 1
    AND (user_id IS NULL OR user_id = (select auth.uid()))
  );
