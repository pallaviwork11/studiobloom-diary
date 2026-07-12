
CREATE TABLE public.days (
  date DATE PRIMARY KEY,
  released BOOLEAN NOT NULL DEFAULT false,
  xp_total INTEGER NOT NULL DEFAULT 0,
  completion_pct INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.days TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.days TO authenticated;
GRANT ALL ON public.days TO service_role;

ALTER TABLE public.days ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view days" ON public.days FOR SELECT USING (true);
CREATE POLICY "Anyone can insert days" ON public.days FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update days" ON public.days FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can delete days" ON public.days FOR DELETE USING (true);

CREATE OR REPLACE FUNCTION public.set_days_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER trg_days_updated_at BEFORE UPDATE ON public.days
FOR EACH ROW EXECUTE FUNCTION public.set_days_updated_at();
