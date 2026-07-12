
-- Clear pre-auth public data
DELETE FROM public.blocks;
DELETE FROM public.days;

-- BLOCKS: add user ownership
ALTER TABLE public.blocks
  ADD COLUMN user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS blocks_user_id_idx ON public.blocks(user_id);

DROP POLICY IF EXISTS "Anyone can view blocks" ON public.blocks;
DROP POLICY IF EXISTS "Anyone can insert blocks" ON public.blocks;
DROP POLICY IF EXISTS "Anyone can update blocks" ON public.blocks;
DROP POLICY IF EXISTS "Anyone can delete blocks" ON public.blocks;

CREATE POLICY "Users view own blocks" ON public.blocks FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own blocks" ON public.blocks FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own blocks" ON public.blocks FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own blocks" ON public.blocks FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- DAYS: add user ownership. Existing PK is (date) — change to (user_id, date).
ALTER TABLE public.days
  ADD COLUMN user_id UUID NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE;

-- Drop the existing primary key on days(date) if present, then set composite PK
DO $$
DECLARE
  pk_name TEXT;
BEGIN
  SELECT conname INTO pk_name
  FROM pg_constraint
  WHERE conrelid = 'public.days'::regclass AND contype = 'p';
  IF pk_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.days DROP CONSTRAINT %I', pk_name);
  END IF;
END $$;
ALTER TABLE public.days ADD PRIMARY KEY (user_id, date);

DROP POLICY IF EXISTS "Anyone can view days" ON public.days;
DROP POLICY IF EXISTS "Anyone can insert days" ON public.days;
DROP POLICY IF EXISTS "Anyone can update days" ON public.days;
DROP POLICY IF EXISTS "Anyone can delete days" ON public.days;

CREATE POLICY "Users view own days" ON public.days FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own days" ON public.days FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own days" ON public.days FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users delete own days" ON public.days FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- SETTINGS: per-user key/value store
CREATE TABLE public.settings (
  user_id UUID NOT NULL DEFAULT auth.uid() PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  ambient_sound BOOLEAN NOT NULL DEFAULT false,
  reduced_motion BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.settings TO authenticated;
GRANT ALL ON public.settings TO service_role;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own settings" ON public.settings FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON public.settings
FOR EACH ROW EXECUTE FUNCTION public.set_days_updated_at();

-- AFFIRMATIONS stays public-read (already is)
