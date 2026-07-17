/**
 * RLS regression tests.
 *
 * Verifies that a signed-in user CANNOT read, update, or delete rows
 * owned by another user in the tables that carry personal data:
 *   - public.blocks
 *   - public.days
 *   - public.settings
 *
 * Uses the service-role key ONLY to (a) create two confirmed test users
 * and (b) clean them up at the end. All assertions run through anon
 * clients scoped to each user's session, exactly like the browser app.
 */
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const ANON_KEY =
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_ANON_KEY!;

if (!SUPABASE_URL || !SERVICE_KEY || !ANON_KEY) {
  throw new Error(
    "Missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY / SUPABASE_PUBLISHABLE_KEY",
  );
}

const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function anonClient(): SupabaseClient {
  return createClient(SUPABASE_URL, ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function makeUser() {
  const email = `rls-test-${crypto.randomUUID()}@example.com`;
  const password = `Test-${crypto.randomUUID()}-A1`;
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !data.user) throw error ?? new Error("createUser failed");
  const client = anonClient();
  const { error: signInErr } = await client.auth.signInWithPassword({
    email,
    password,
  });
  if (signInErr) throw signInErr;
  return { id: data.user.id, email, client };
}

let userA: Awaited<ReturnType<typeof makeUser>>;
let userB: Awaited<ReturnType<typeof makeUser>>;
const createdUserIds: string[] = [];

beforeAll(async () => {
  userA = await makeUser();
  userB = await makeUser();
  createdUserIds.push(userA.id, userB.id);
}, 60_000);

afterAll(async () => {
  for (const id of createdUserIds) {
    await admin.from("blocks").delete().eq("user_id", id);
    await admin.from("days").delete().eq("user_id", id);
    await admin.from("settings").delete().eq("user_id", id);
    await admin.auth.admin.deleteUser(id);
  }
});

describe("blocks RLS", () => {
  it("A cannot SELECT B's blocks, cannot UPDATE/DELETE them, cannot INSERT as B", async () => {
    const today = new Date().toISOString().slice(0, 10);

    const { data: aRow, error: aInsErr } = await userA.client
      .from("blocks")
      .insert({ date: today, title: "A private", emoji: "🌸", color: "lilac" })
      .select()
      .single();
    expect(aInsErr).toBeNull();
    expect(aRow?.user_id).toBe(userA.id);

    const { data: bRow, error: bInsErr } = await userB.client
      .from("blocks")
      .insert({ date: today, title: "B private", emoji: "🌷", color: "pink" })
      .select()
      .single();
    expect(bInsErr).toBeNull();
    expect(bRow?.user_id).toBe(userB.id);

    // A cannot see B's row
    const { data: seenByA } = await userA.client
      .from("blocks")
      .select("id")
      .eq("id", bRow!.id);
    expect(seenByA ?? []).toHaveLength(0);

    // A's own listing only contains A's row
    const { data: listA } = await userA.client.from("blocks").select("user_id");
    expect(listA?.every((r) => r.user_id === userA.id)).toBe(true);

    // A cannot UPDATE B's row (RLS filters — no rows updated, no error)
    const { data: updated } = await userA.client
      .from("blocks")
      .update({ title: "hacked" })
      .eq("id", bRow!.id)
      .select();
    expect(updated ?? []).toHaveLength(0);

    // Confirm B's row is untouched
    const { data: bCheck } = await userB.client
      .from("blocks")
      .select("title")
      .eq("id", bRow!.id)
      .single();
    expect(bCheck?.title).toBe("B private");

    // A cannot DELETE B's row
    const { data: deleted } = await userA.client
      .from("blocks")
      .delete()
      .eq("id", bRow!.id)
      .select();
    expect(deleted ?? []).toHaveLength(0);
    const { data: stillThere } = await userB.client
      .from("blocks")
      .select("id")
      .eq("id", bRow!.id);
    expect(stillThere ?? []).toHaveLength(1);

    // A cannot INSERT a row while forging user_id = B
    const { error: forgeErr } = await userA.client
      .from("blocks")
      .insert({
        date: today,
        title: "forged",
        emoji: "💀",
        color: "lilac",
        user_id: userB.id,
      });
    expect(forgeErr).not.toBeNull();
  });
});

describe("days RLS", () => {
  it("A cannot SELECT/UPDATE/DELETE B's days row, cannot forge user_id", async () => {
    const today = new Date().toISOString().slice(0, 10);

    // days PK is (user_id, date) — no `id` column.
    const { data: bDay, error: bErr } = await userB.client
      .from("days")
      .insert({ date: today, reflection: "B secret", xp_total: 42 })
      .select()
      .single();
    expect(bErr).toBeNull();
    expect(bDay?.user_id).toBe(userB.id);

    const { data: seen } = await userA.client
      .from("days")
      .select("date")
      .eq("user_id", userB.id)
      .eq("date", today);
    expect(seen ?? []).toHaveLength(0);

    const { data: upd } = await userA.client
      .from("days")
      .update({ reflection: "hacked" })
      .eq("user_id", userB.id)
      .eq("date", today)
      .select();
    expect(upd ?? []).toHaveLength(0);

    const { data: del } = await userA.client
      .from("days")
      .delete()
      .eq("user_id", userB.id)
      .eq("date", today)
      .select();
    expect(del ?? []).toHaveLength(0);

    const { data: still } = await userB.client
      .from("days")
      .select("reflection")
      .eq("user_id", userB.id)
      .eq("date", today)
      .single();
    expect(still?.reflection).toBe("B secret");

    const { error: forgeErr } = await userA.client
      .from("days")
      .insert({ date: today, reflection: "forged", user_id: userB.id });
    expect(forgeErr).not.toBeNull();
  });
});

describe("settings RLS", () => {
  it("A cannot read or mutate B's settings row", async () => {
    const { error: bErr } = await userB.client
      .from("settings")
      .insert({ ambient_sound: true, reduced_motion: false });
    expect(bErr).toBeNull();

    // A sees no settings rows (they haven't inserted any)
    const { data: seenByA } = await userA.client
      .from("settings")
      .select("user_id");
    expect(seenByA?.every((r) => r.user_id === userA.id)).toBe(true);
    expect(seenByA?.some((r) => r.user_id === userB.id)).toBeFalsy();

    // A cannot flip B's ambient_sound
    const { data: upd } = await userA.client
      .from("settings")
      .update({ ambient_sound: false })
      .eq("user_id", userB.id)
      .select();
    expect(upd ?? []).toHaveLength(0);

    const { data: bCheck } = await userB.client
      .from("settings")
      .select("ambient_sound")
      .single();
    expect(bCheck?.ambient_sound).toBe(true);

    // A cannot delete B's settings
    const { data: del } = await userA.client
      .from("settings")
      .delete()
      .eq("user_id", userB.id)
      .select();
    expect(del ?? []).toHaveLength(0);
  });
});

describe("anonymous access", () => {
  it("a signed-out client cannot read blocks/days/settings", async () => {
    const anon = anonClient();
    for (const table of ["blocks", "days", "settings"] as const) {
      const { data } = await anon.from(table).select("id").limit(1);
      expect(data ?? []).toHaveLength(0);
    }
    // Affirmations remain publicly readable by design
    const { data: affs } = await anon
      .from("affirmations")
      .select("id")
      .limit(1);
    expect(affs?.length ?? 0).toBeGreaterThan(0);
  });
});
