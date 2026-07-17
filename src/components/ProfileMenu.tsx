import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const OWNER_EMAIL = "ppbrahma@gmail.com";

type Profile = {
  email: string | null;
  name: string | null;
  avatarUrl: string | null;
};

function loadProfile(): Promise<Profile> {
  return supabase.auth.getUser().then(({ data }) => {
    const u = data.user;
    const meta = (u?.user_metadata ?? {}) as Record<string, unknown>;
    const name =
      (typeof meta.full_name === "string" && meta.full_name) ||
      (typeof meta.name === "string" && meta.name) ||
      null;
    const avatarUrl =
      (typeof meta.avatar_url === "string" && meta.avatar_url) ||
      (typeof meta.picture === "string" && meta.picture) ||
      null;
    return { email: u?.email ?? null, name, avatarUrl };
  });
}

export function ProfileMenu() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => {
    let cancelled = false;
    loadProfile().then((p) => {
      if (!cancelled) setProfile(p);
    });
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      loadProfile().then((p) => {
        if (!cancelled) setProfile(p);
      });
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function handleSignOut() {
    setBusy(true);
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    setOpen(false);
    navigate({ to: "/auth", replace: true });
  }

  const email = profile?.email ?? "";
  const initial =
    (profile?.name ?? profile?.email ?? "?").trim().charAt(0).toUpperCase() ||
    "?";
  const isOwner = email.toLowerCase() === OWNER_EMAIL;

  return (
    <div ref={rootRef} className="fixed right-4 top-4 z-40 sm:right-6 sm:top-6">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Open profile menu"
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-white/80 bg-gradient-to-br from-[color:var(--color-blush)] to-[color:var(--color-lilac)] text-sm font-bold text-[color:var(--color-magic)] shadow-[0_10px_24px_-10px_rgba(180,150,220,0.7)] backdrop-blur transition hover:scale-105 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-magic)]"
      >
        {profile?.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatarUrl}
            alt=""
            aria-hidden
            width={44}
            height={44}
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span>{initial}</span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Profile"
          className="absolute right-0 mt-2 w-72 origin-top-right animate-hero-in rounded-3xl border border-white/70 bg-white/95 p-4 shadow-[var(--shadow-soft)] backdrop-blur"
        >
          <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-[color:var(--color-blush)]/60 to-[color:var(--color-lilac)]/60 px-3 py-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/80 text-base font-bold text-[color:var(--color-magic)] shadow-inner">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt=""
                  aria-hidden
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span>{initial}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-bold text-[color:var(--color-magic)]">
                {profile?.name ?? "Bloom friend"}
              </div>
              <div className="truncate text-xs text-[color:var(--color-muted-foreground)]">
                {email || "signed in"}
              </div>
            </div>
          </div>

          {isOwner && (
            <Link
              to="/app/owner"
              onClick={() => setOpen(false)}
              role="menuitem"
              className="mt-3 flex w-full items-center gap-2 rounded-2xl border border-[color:var(--color-lilac-deep)]/25 bg-white/80 px-3 py-2.5 text-sm font-semibold text-[color:var(--color-magic)] transition hover:bg-white active:scale-[0.98]"
            >
              <Lock size={15} strokeWidth={2.2} />
              Owner Insights
            </Link>
          )}

          <button
            onClick={handleSignOut}
            disabled={busy}
            role="menuitem"
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border border-[color:var(--color-lilac-deep)]/25 bg-white/90 px-3 py-2.5 text-sm font-semibold text-[color:var(--color-magic)] transition hover:scale-[0.99] active:scale-[0.97] disabled:opacity-60"
          >
            <LogOut size={15} strokeWidth={2.2} />
            {busy ? "Signing out…" : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}
