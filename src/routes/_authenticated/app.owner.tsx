import { createFileRoute, redirect } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getOwnerInsights } from "@/lib/owner-insights.functions";

const OWNER_EMAIL = "ppbrahma@gmail.com";

export const Route = createFileRoute("/_authenticated/app/owner")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    const email = (data.user?.email ?? "").toLowerCase();
    if (email !== OWNER_EMAIL) {
      throw redirect({ to: "/app" });
    }
  },
  component: OwnerInsights,
});

function fmt(dt: string | null) {
  if (!dt) return "—";
  return new Date(dt).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function OwnerInsights() {
  const fetchInsights = useServerFn(getOwnerInsights);
  const { data, isLoading, error } = useQuery({
    queryKey: ["owner-insights"],
    queryFn: () => fetchInsights(),
    refetchOnWindowFocus: false,
  });

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:py-12">
      <header className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-[color:var(--color-magic)] sm:text-4xl">
          🔒 Owner Insights
        </h1>
        <p className="mt-1 text-sm text-[color:var(--color-muted-foreground)]">
          Private dashboard — visible only to {OWNER_EMAIL}. Read-only.
        </p>
      </header>

      {isLoading && (
        <div className="rounded-3xl border border-white/60 bg-white/70 p-8 text-center text-[color:var(--color-muted-foreground)] shadow-[var(--shadow-soft)]">
          Loading insights…
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {(error as Error).message === "Forbidden"
            ? "Access denied."
            : `Error: ${(error as Error).message}`}
        </div>
      )}

      {data && (
        <>
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Total users" value={data.totalUsers} />
            <Stat label="Sign-ups (7d)" value={data.recentSignups} />
            <Stat label="Total tracks" value={data.totalTracks} />
            <Stat label="Days released" value={data.totalDays} />
          </section>

          <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Stat label="Page visits (all-time)" value={data.analytics.totalVisits} />
            <Stat label="Page visits (7d)" value={data.analytics.visits7d} />
          </section>

          <section className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-white/60 bg-white/80 p-5 shadow-[var(--shadow-soft)]">
              <h2 className="mb-3 font-serif text-lg font-bold text-[color:var(--color-magic)]">
                🌍 Top countries
              </h2>
              {data.analytics.topCountries.length === 0 ? (
                <p className="text-sm text-[color:var(--color-muted-foreground)]">
                  No visits recorded yet.
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {data.analytics.topCountries.map((c) => (
                    <li key={c.country} className="flex justify-between border-b border-white/70 py-1">
                      <span className="font-medium text-[color:var(--color-magic)]">{c.country}</span>
                      <span className="text-[color:var(--color-muted-foreground)]">{c.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-3xl border border-white/60 bg-white/80 p-5 shadow-[var(--shadow-soft)]">
              <h2 className="mb-3 font-serif text-lg font-bold text-[color:var(--color-magic)]">
                🔗 Top pages
              </h2>
              {data.analytics.topPaths.length === 0 ? (
                <p className="text-sm text-[color:var(--color-muted-foreground)]">
                  No visits recorded yet.
                </p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {data.analytics.topPaths.map((p) => (
                    <li key={p.path} className="flex justify-between gap-3 border-b border-white/70 py-1">
                      <span className="truncate font-mono text-xs text-[color:var(--color-magic)]">{p.path}</span>
                      <span className="text-[color:var(--color-muted-foreground)]">{p.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="mt-8 rounded-3xl border border-white/60 bg-white/80 p-4 shadow-[var(--shadow-soft)] sm:p-6">
            <h2 className="mb-4 font-serif text-xl font-bold text-[color:var(--color-magic)]">
              Registered users
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-[color:var(--color-muted-foreground)]">
                  <tr>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Signed up</th>
                    <th className="py-2 pr-4">Last sign-in</th>
                    <th className="py-2 pr-4">Confirmed</th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((u) => (
                    <tr key={u.id} className="border-t border-white/70">
                      <td className="py-2 pr-4 font-medium text-[color:var(--color-magic)]">
                        {u.email ?? "—"}
                      </td>
                      <td className="py-2 pr-4">{fmt(u.created_at)}</td>
                      <td className="py-2 pr-4">{fmt(u.last_sign_in_at)}</td>
                      <td className="py-2 pr-4">
                        {u.confirmed ? "✅" : "—"}
                      </td>
                    </tr>
                  ))}
                  {data.users.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-6 text-center text-[color:var(--color-muted-foreground)]"
                      >
                        No users yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl border border-white/60 bg-white/80 p-4 text-center shadow-[var(--shadow-soft)]">
      <div className="text-3xl font-bold text-[color:var(--color-magic)]">
        {value}
      </div>
      <div className="mt-1 text-xs uppercase tracking-wide text-[color:var(--color-muted-foreground)]">
        {label}
      </div>
    </div>
  );
}
