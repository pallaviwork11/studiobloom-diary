import { createFileRoute } from "@tanstack/react-router";

// Lightweight, privacy-friendly page-visit tracker.
// - No IP stored (Cloudflare gives us the approximate country only)
// - No user id, no auth token
// - Only path, country, referrer host, and a truncated user agent
export const Route = createFileRoute("/api/public/track-visit")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as {
            path?: unknown;
            referrer?: unknown;
          };
          const rawPath = typeof body.path === "string" ? body.path : "/";
          // Only keep the pathname portion (drop query/hash), cap length.
          const path = rawPath.split(/[?#]/)[0].slice(0, 200) || "/";
          const country =
            request.headers.get("cf-ipcountry") ||
            request.headers.get("x-vercel-ip-country") ||
            null;
          let referrer: string | null = null;
          if (typeof body.referrer === "string" && body.referrer) {
            try {
              referrer = new URL(body.referrer).host.slice(0, 120) || null;
            } catch {
              referrer = null;
            }
          }
          const ua = (request.headers.get("user-agent") || "").slice(0, 200) || null;

          const { supabaseAdmin } = await import(
            "@/integrations/supabase/client.server"
          );
          await supabaseAdmin.from("page_visits").insert({
            path,
            country,
            referrer,
            user_agent: ua,
          });
          return new Response("ok", { status: 200 });
        } catch {
          // Never let analytics fail loudly.
          return new Response("ok", { status: 200 });
        }
      },
    },
  },
});
