# Studio Bloom — Plan

A whimsical fairytale productivity app where each day is an "album" and tasks are "tracks."

## 1. Backend (Lovable Cloud)

Enable Lovable Cloud and create table `blocks`:
- `id` uuid pk default `gen_random_uuid()`
- `date` date, `title` text, `emoji` text, `color` text
- `start_time` text, `end_time` text, `music_url` text
- `status` text default `'pending'`
- `xp` int default 10, `is_tracked` bool default true
- `user_id` uuid (nullable for now — public single-user demo, RLS open so it works without auth)

Since the spec doesn't mention auth, I'll make it a single-user public app: RLS enabled with permissive policies for anon (read/write all rows). Simple and matches the whimsical scope.

## 2. Design system (`src/styles.css`)

- Pastel gradient background: lilac `#E9E3FF` → blush `#FFE3F1` → cream `#FFF7EF`
- Add Google font (Fredoka or Quicksand) via `<link>` in `__root.tsx`
- Tokens for lilac, blush, cream, mint, peach, sky pastels
- `--radius` bumped to 20px; soft shadows
- Keyframes: `float`, `bounce-soft`, `sparkle`, `glow-pulse`
- Update `__root.tsx` head: title "Studio Bloom", description, og tags

## 3. Routes

- `/` (`src/routes/index.tsx`) — Today's Album (only screen needed)

## 4. Components

- `TopBar` — total XP today, level label (Sprout 🌱 <50, Bloom 🌸 <150, Radiant 🌟 ≥150), 🌸 streak counter
- `TrackCard` — emoji + title + time range + ▶ music link, four status buttons (✅ 🌗 🟡 ⏭️), colored per pastel `color` field, glow + sparkle when Done, triggers mascot bounce via shared state
- `AddTrackDialog` — cute form (title, emoji picker input, color select from pastel palette, start/end time, music URL)
- `DogMascot` — fixed bottom-right cartoon dog (SVG), bounces on completion via a `bounceKey` prop
- `FloatingDecor` — background layer of floating flower/sparkle emojis with staggered `float` animation

## 5. Data layer

Use `@/integrations/supabase/client` directly from the component (single-user, RLS-open, simplest path — no server functions needed). TanStack Query:
- `useQuery(['blocks', today])` → select where date=today
- Mutations for insert (add track) and update (status change) with `invalidateQueries`
- Streak query: fetch distinct dates with any completed status, compute consecutive streak client-side

XP math: Done=xp, 50%=xp/2, Partial=xp/4, Skip=0. Sum for top bar.

## 6. Feel

- Cards: 20px radius, soft `shadow-[0_10px_30px_-10px_rgba(180,150,220,0.35)]`, gentle hover lift
- Status buttons scale + wiggle on click
- Completed card gets ring + sparkle SVG burst + `animate-[glow-pulse]`
- Mobile: single column, comfy spacing, big tap targets

## Technical notes

- Tailwind v4 tokens in `@theme` inline block; add pastel colors & Fredoka font family
- Font `<link>` in `__root.tsx` head (not `@import` in CSS)
- Migration includes `GRANT`s + RLS `USING (true) WITH CHECK (true)` policies for anon+authenticated
- All queries use browser Supabase client — no server functions since data is public

Ready to build on approval.