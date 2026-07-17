import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const OWNER_EMAIL = "ppbrahma@gmail.com";

function assertOwner(claims: { email?: string | null } | null | undefined) {
  const email = (claims?.email ?? "").toString().toLowerCase();
  if (email !== OWNER_EMAIL) {
    throw new Error("Forbidden");
  }
}

export const getOwnerInsights = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    assertOwner(context.claims as { email?: string | null });

    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );

    // Users (list first 200 most recent by created_at)
    const { data: usersPage, error: usersErr } =
      await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (usersErr) throw new Error(usersErr.message);

    const users = (usersPage?.users ?? [])
      .map((u) => ({
        id: u.id,
        email: u.email ?? null,
        created_at: u.created_at,
        last_sign_in_at: u.last_sign_in_at ?? null,
        confirmed: Boolean(u.email_confirmed_at || u.confirmed_at),
      }))
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );

    // Total tracks (blocks)
    const { count: totalTracks, error: tracksErr } = await supabaseAdmin
      .from("blocks")
      .select("id", { count: "exact", head: true });
    if (tracksErr) throw new Error(tracksErr.message);

    // Total days released
    const { count: totalDays, error: daysErr } = await supabaseAdmin
      .from("days")
      .select("id", { count: "exact", head: true });
    if (daysErr) throw new Error(daysErr.message);

    // Sign-ups in last 7 days
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentSignups = users.filter(
      (u) => new Date(u.created_at) >= weekAgo,
    ).length;

    return {
      totalUsers: users.length,
      recentSignups,
      totalTracks: totalTracks ?? 0,
      totalDays: totalDays ?? 0,
      users,
    };
  });
