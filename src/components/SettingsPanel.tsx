import { useEffect, useState } from "react";
import { Settings, X, LogOut } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const MOTION_KEY = "bloom.reduced-motion";

function applyReducedMotion(on: boolean) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("reduce-motion", on);
}

export function SettingsPanel() {
  const [open, setOpen] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(MOTION_KEY) === "on";
      setReduced(saved);
      applyReducedMotion(saved);
    } catch {
      /* ignore */
    }
  }, []);

  function toggleReduced() {
    const next = !reduced;
    setReduced(next);
    applyReducedMotion(next);
    try {
      localStorage.setItem(MOTION_KEY, next ? "on" : "off");
    } catch {
      /* ignore */
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Open settings"
        className="fixed bottom-20 left-20 z-30 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/70 bg-white/85 text-[color:var(--color-magic)] shadow-[0_10px_24px_-10px_rgba(180,150,220,0.7)] backdrop-blur transition hover:scale-110 active:scale-95 sm:bottom-24 sm:left-24"
      >
        <Settings size={18} strokeWidth={2.2} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[color:var(--color-magic)]/20 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-label="Settings"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[24px] border border-white/70 bg-white/95 p-6 shadow-[var(--shadow-soft)]"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[color:var(--color-magic)]">
                Settings
              </h2>
              <button
                aria-label="Close settings"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[color:var(--color-muted-foreground)] transition hover:bg-[color:var(--color-lilac)]/40 active:scale-95"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 space-y-3">
              <SoundRow />
              <ToggleRow
                label="Reduce motion"
                description="Softer, less animated interface"
                on={reduced}
                onToggle={toggleReduced}
              />
              <button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent("bloom:test-review"));
                  setOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[color:var(--color-lilac-deep)]/25 bg-gradient-to-r from-[color:var(--color-lilac)] to-[color:var(--color-blush)] px-4 py-3 text-sm font-bold text-[color:var(--color-magic)] transition hover:scale-[0.99] active:scale-[0.97]"
              >
                🧪 Test Evening Release
              </button>
              <SignOutRow onDone={() => setOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function SignOutRow({ onDone }: { onDone: () => void }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  async function handleSignOut() {
    setBusy(true);
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    onDone();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <button
      onClick={handleSignOut}
      disabled={busy}
      className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[color:var(--color-lilac-deep)]/25 bg-white/90 px-4 py-3 text-sm font-semibold text-[color:var(--color-magic)] transition hover:scale-[0.99] active:scale-[0.97] disabled:opacity-60"
    >
      <LogOut size={16} strokeWidth={2.2} />
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}



function SoundRow() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    try {
      setOn(localStorage.getItem("bloom.ambient.on") === "on");
    } catch {
      /* ignore */
    }
  }, []);
  return (
    <ToggleRow
      label="Ambient sound"
      description="Use the 🔊 button to start; toggle memory here"
      on={on}
      onToggle={() => {
        const next = !on;
        setOn(next);
        try {
          localStorage.setItem("bloom.ambient.on", next ? "on" : "off");
        } catch {
          /* ignore */
        }
      }}
    />
  );
}

function ToggleRow({
  label,
  description,
  on,
  onToggle,
}: {
  label: string;
  description: string;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-[color:var(--color-lilac)]/40 px-4 py-3">
      <div className="min-w-0">
        <div className="text-sm font-bold text-[color:var(--color-magic)]">
          {label}
        </div>
        <div className="text-xs text-[color:var(--color-muted-foreground)]">
          {description}
        </div>
      </div>
      <button
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={onToggle}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          on
            ? "bg-gradient-to-r from-[color:var(--color-lilac-deep)] to-[color:var(--color-blush-deep)]"
            : "bg-[color:var(--color-muted)]"
        }`}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
            on ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}
