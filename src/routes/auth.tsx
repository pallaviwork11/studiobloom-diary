import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { FloatingDecor } from "@/components/FloatingDecor";

export const Route = createFileRoute("/auth")({
  ssr: false,
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/app" });
    });
  }, [navigate]);

  function validatePassword(pw: string): string | null {
    if (pw.length < 8) return "Password must be at least 8 characters.";
    if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw))
      return "Password must include both letters and numbers.";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setLoading(true);
    try {
      if (mode === "signup") {
        const pwErr = validatePassword(password);
        if (pwErr) {
          setErr(pwErr);
          setLoading(false);
          return;
        }
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/app` },
        });
        if (error) throw error;
        setMsg("Check your email to confirm your account 🌸 — then sign in.");
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/app" });
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setErr(null);
    setLoading(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setErr(result.error.message || "Google sign-in failed");
      setLoading(false);
      return;
    }
    if (result.redirected) return;
    navigate({ to: "/app" });
  }


  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#FFE3F1] via-[#FFF7EF] to-[#E9E3FF] px-4 py-10">
      <FloatingDecor />
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] max-w-md flex-col items-center justify-center">
        <div className="mb-6 text-center">
          <div className="text-5xl">🌸</div>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-[color:var(--color-magic)]">
            Studio Bloom
          </h1>
          <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
            {mode === "signup"
              ? "Create your private little album ✨"
              : "Sign in to open today's album"}
          </p>
        </div>

        <div className="w-full rounded-[24px] border border-white/70 bg-white/85 p-6 shadow-[var(--shadow-soft)] backdrop-blur">
          <button
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[color:var(--color-lilac-deep)]/30 bg-white px-4 py-2 text-sm font-semibold text-[color:var(--color-magic)] shadow-sm transition hover:scale-[0.99] active:scale-[0.97] disabled:opacity-60"
          >
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
              <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/>
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.6 6.1 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
              <path fill="#4CAF50" d="M24 44c5.4 0 10.3-2.1 14-5.4l-6.5-5.3C29.5 34.9 26.9 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.6 39.6 16.2 44 24 44z"/>
              <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.6l6.5 5.3C41.9 35.6 44 30.2 44 24c0-1.3-.1-2.3-.4-3.5z"/>
            </svg>
            Continue with Google
          </button>

          <div className="my-4 flex items-center gap-3 text-xs text-[color:var(--color-muted-foreground)]">
            <span className="h-px flex-1 bg-[color:var(--color-lilac-deep)]/20" />
            or with email
            <span className="h-px flex-1 bg-[color:var(--color-lilac-deep)]/20" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="email" className="mb-1 block text-xs font-semibold text-[color:var(--color-magic)]">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[44px] w-full rounded-2xl border border-[color:var(--color-lilac-deep)]/25 bg-white/90 px-4 py-2 text-sm outline-none focus:border-[color:var(--color-lilac-deep)] focus:ring-2 focus:ring-[color:var(--color-lilac-deep)]/30"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1 block text-xs font-semibold text-[color:var(--color-magic)]">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-[44px] w-full rounded-2xl border border-[color:var(--color-lilac-deep)]/25 bg-white/90 px-4 py-2 text-sm outline-none focus:border-[color:var(--color-lilac-deep)] focus:ring-2 focus:ring-[color:var(--color-lilac-deep)]/30"
              />
              {mode === "signup" && (
                <p className="mt-1 text-[10px] text-[color:var(--color-muted-foreground)]">
                  At least 8 characters, with letters and numbers.
                </p>
              )}

            </div>

            {err && (
              <div className="rounded-xl bg-[#FFE3F1] px-3 py-2 text-xs text-[color:var(--color-magic)]">
                {err}
              </div>
            )}
            {msg && (
              <div className="rounded-xl bg-[#E9E3FF] px-3 py-2 text-xs text-[color:var(--color-magic)]">
                {msg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="min-h-[44px] w-full rounded-full bg-gradient-to-r from-[color:var(--color-lilac-deep)] to-[color:var(--color-blush-deep)] px-4 py-2 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(180,150,220,0.7)] transition hover:scale-[0.99] active:scale-[0.97] disabled:opacity-60"
            >
              {loading ? "…" : mode === "signup" ? "Create account 🌸" : "Sign in ✨"}
            </button>
          </form>

          <div className="mt-4 text-center text-xs text-[color:var(--color-muted-foreground)]">
            {mode === "signup" ? "Already have an account?" : "New here?"}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "signup" ? "signin" : "signup");
                setErr(null);
                setMsg(null);
              }}
              className="font-semibold text-[color:var(--color-magic)] underline-offset-2 hover:underline"
            >
              {mode === "signup" ? "Sign in" : "Create an account"}
            </button>
          </div>
        </div>

        <p className="mt-6 text-xs text-[color:var(--color-muted-foreground)]">
          made with 💜 in a little garden
        </p>
      </div>
    </div>
  );
}
