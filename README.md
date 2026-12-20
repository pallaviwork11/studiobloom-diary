# Studio Bloom: Today's Album

Build a whimsical, fairytale-styled personal productivity web app called Studio Bloom. Concept: a day is a music "album" and each task is a "track." Use React + Tailwind and connect Supabase for storage.

Aesthetic (very important): soft, magical, whimsy fairy vibe. Pastel gradient background using light lilac (#E9E3FF), blush pink (#FFE3F1), and cream (#FFF7EF). Floating flower and sparkle decorations (emoji or SVG), rounded 20px cards with soft shadows, playful rounded font, generous spacing, gentle bounce/float animations. Cute and joyful, never corporate or dark. Add a small cute cartoon dog mascot in the corner.

Data: create a Supabase table blocks with columns: id (uuid, pk, default uuid), date (date), title (text), emoji (text), color (text), start_time (text), end_time (text), music_url (text), status (text, default 'pending'), xp (int, default 10), is_tracked (bool, default true).

Home = "Today's Album": big friendly heading "Today's Album — [today's date]." Show today's blocks as colorful pastel cards; each card shows emoji + title + time range + a small "▶ music" link that opens music_url in a new tab. Each card has four status buttons: ✅ Done, 🌗 50%, 🟡 Partial, ⏭️ Skip. Selecting a status colors the card and awards XP (Done = full xp, 50% = half, Partial = quarter, Skip = 0). Completed cards get a soft glow + a sparkle animation and the dog mascot does a little happy bounce.

Top bar: show total XP earned today (sum based on statuses) and a friendly level label (Sprout 🌱 under 50 XP, Bloom 🌸 under 150, Radiant 🌟 above). Add a 🌸 streak counter (days in a row with any completion).

Add track: a "＋ Add track" button opens a cute form (title, emoji, color, start time, end time, optional music URL) and inserts a row for today.

Make it mobile-friendly and make the whole thing feel magical, soft, and delightful.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://studiobloom-diary.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f491e603-883e-47b2-a5ea-dd85d47b4757).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
