import { Link } from "@tanstack/react-router";
import { Home, Flower2, Moon } from "lucide-react";

type NavKey = "today" | "journey" | "evening";

interface Props {
  current: NavKey;
  eveningUnlocked: boolean;
  onEveningClick: () => void;
}

interface Item {
  key: NavKey;
  label: string;
  emoji: string;
  Icon: typeof Home;
}

const ITEMS: Item[] = [
  { key: "today", label: "Today", emoji: "🏠", Icon: Home },
  { key: "journey", label: "Journey", emoji: "🌷", Icon: Flower2 },
  { key: "evening", label: "Evening Release", emoji: "🌙", Icon: Moon },
];

export function PrimaryNav({ current, eveningUnlocked, onEveningClick }: Props) {
  return (
    <>
      {/* Desktop / tablet nav — horizontal pill row */}
      <nav
        aria-label="Primary"
        className="mx-auto mt-4 hidden w-full max-w-xl items-center justify-center gap-2 rounded-full border border-white/60 bg-white/60 p-1.5 shadow-[var(--shadow-soft)] backdrop-blur sm:flex"
      >
        {ITEMS.map((item) => {
          const active = current === item.key;
          const isEvening = item.key === "evening";
          const eveningLocked = isEvening && !eveningUnlocked;
          const shared = `flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
            active
              ? "bg-gradient-to-r from-[color:var(--color-lilac-deep)] via-[color:var(--color-blush-deep)] to-[color:var(--color-peach)] text-white shadow-[0_10px_24px_-10px_rgba(180,150,220,0.7)]"
              : "text-[color:var(--color-magic)] hover:bg-white/70"
          }`;

          if (isEvening) {
            return (
              <button
                key={item.key}
                onClick={eveningLocked ? undefined : onEveningClick}
                disabled={eveningLocked}
                aria-disabled={eveningLocked}
                aria-label={
                  eveningLocked
                    ? "Evening Release — unlocks at 9 PM"
                    : "Start evening release"
                }
                className={`${shared} ${
                  eveningLocked
                    ? "cursor-not-allowed text-[color:var(--color-muted-foreground)] opacity-70 hover:bg-transparent"
                    : ""
                }`}
              >
                <item.Icon size={16} strokeWidth={2.4} />
                <span className="flex flex-col items-start leading-tight">
                  <span>{item.label}</span>
                  {eveningLocked && (
                    <span className="text-[10px] font-medium normal-case tracking-normal opacity-75">
                      unlocks at 9 PM
                    </span>
                  )}
                </span>
              </button>
            );
          }

          return (
            <Link
              key={item.key}
              to={item.key === "today" ? "/" : "/journey"}
              className={shared}
              activeOptions={{ exact: true }}
            >
              <item.Icon size={16} strokeWidth={2.4} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/60 bg-white/85 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_-10px_rgba(180,150,220,0.4)] backdrop-blur sm:hidden"
      >
        <ul className="mx-auto flex max-w-md items-stretch justify-between gap-1">
          {ITEMS.map((item) => {
            const active = current === item.key;
            const label =
              item.key === "evening" ? "Evening" : item.label;
            const cls = `flex min-h-[52px] w-full flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1 text-[11px] font-bold transition ${
              active
                ? "bg-gradient-to-b from-[color:var(--color-blush)] to-[color:var(--color-lilac)] text-[color:var(--color-magic)] shadow-inner"
                : "text-[color:var(--color-muted-foreground)]"
            }`;

            if (item.key === "evening") {
              const locked = !eveningUnlocked;
              return (
                <li key={item.key} className="flex-1">
                  <button
                    onClick={locked ? undefined : onEveningClick}
                    disabled={locked}
                    aria-disabled={locked}
                    aria-label={
                      locked
                        ? "Evening Release — unlocks at 9 PM"
                        : "Start evening release"
                    }
                    className={`${cls} ${
                      locked ? "cursor-not-allowed opacity-60" : ""
                    }`}
                  >
                    <item.Icon size={20} strokeWidth={2.2} />
                    <span>{label}</span>
                    {locked && (
                      <span className="text-[9px] font-medium normal-case opacity-75">
                        unlocks 9 PM
                      </span>
                    )}
                  </button>
                </li>
              );
            }
            return (
              <li key={item.key} className="flex-1">
                <Link
                  to={item.key === "today" ? "/" : "/journey"}
                  className={cls}
                  activeOptions={{ exact: true }}
                >
                  <item.Icon size={20} strokeWidth={2.2} />
                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
