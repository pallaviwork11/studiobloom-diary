
CREATE TABLE public.blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL DEFAULT CURRENT_DATE,
  title text NOT NULL,
  emoji text NOT NULL DEFAULT '🌸',
  color text NOT NULL DEFAULT 'lilac',
  start_time text,
  end_time text,
  music_url text,
  status text NOT NULL DEFAULT 'pending',
  xp int NOT NULL DEFAULT 10,
  is_tracked boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.blocks TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blocks TO authenticated;
GRANT ALL ON public.blocks TO service_role;

ALTER TABLE public.blocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view blocks" ON public.blocks FOR SELECT USING (true);
CREATE POLICY "Anyone can insert blocks" ON public.blocks FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update blocks" ON public.blocks FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can delete blocks" ON public.blocks FOR DELETE USING (true);

CREATE INDEX blocks_date_idx ON public.blocks(date);
