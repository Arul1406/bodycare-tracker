import { useState } from "react";
import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { BarChart3, MapPin, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { EmptyState, PageHeader, Panel, Stat } from "@/components/app/common";
import { hasSample, useAppData, withoutSample } from "@/lib/store";
import { diffDays, parseKey, todayKey } from "@/lib/dates";
import { adherence, areaCounts, checkinTrend, currentStreak, usesInLastDays, weeklyCounts } from "@/lib/insights";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_app/insights")({
  head: () => pageHead("Insights", "Patterns calculated from your own logs."),
  component: Insights,
});

function Insights() {
  const all = useAppData();
  const hydrated = useHydrated();
  const [includeSample, setIncludeSample] = useState(true);
  const d = includeSample ? all : withoutSample(all);
  const today = todayKey();
  if (!hydrated) return <PageHeader title="Insights" />;
  const weeks = weeklyCounts(d.logs, today);
  const maxW = Math.max(1, ...weeks.map((w) => w.count));
  const areas = areaCounts(d.logs);
  const trend = checkinTrend(d.checkins);
  const adh = adherence(d.logs, d.routine.days, today);
  const first = [...d.logs].sort((a, b) => (a.date < b.date ? -1 : 1))[0];
  return (
    <>
      <PageHeader title="Insights" description="Every number here is calculated from entries you saved. No predictions, no medical claims."
        action={hasSample(all) ? <div className="flex items-center gap-2 rounded-full bg-card px-4 py-2 shadow-soft"><Switch id="inc" checked={includeSample} onCheckedChange={setIncludeSample} /><Label htmlFor="inc">Include sample data</Label></div> : undefined} />
      {!d.logs.length && !d.checkins.length ? (
        <EmptyState icon={BarChart3} title="Not enough data yet" text="Log a few uses and complete a weekly check-in to see your patterns."
          action={<Button asChild className="rounded-full"><Link to="/tracker">Log a use</Link></Button>} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Stat label="Total uses logged" value={d.logs.length} hint={first ? `Since ${parseKey(first.date).toLocaleDateString()}` : undefined} />
            <Stat label="Last 30 days" value={usesInLastDays(d.logs, today, 30)} />
            <Stat label="Current streak" value={`${currentStreak(d.logs, today)} d`} />
            <Stat label="Planned days met" value={adh.pct === null ? "—" : `${adh.pct}%`} hint={adh.pct === null ? "No routine days chosen" : `${adh.done}/${adh.planned} in 28 days`} />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <Panel title="Uses per week" icon={BarChart3}>
              <div className="flex h-48 items-end gap-2" role="img" aria-label={`Uses per week, last 8 weeks: ${weeks.map((w) => w.count).join(", ")}`}>
                {weeks.map((w) => (
                  <div key={w.weekOf} className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-xs font-medium">{w.count}</span>
                    <div className="w-full rounded-xl bg-sage" style={{ height: `${(w.count / maxW) * 140 + 4}px` }} />
                    <span className="text-[10px] text-muted-foreground">{parseKey(w.weekOf).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel title="Areas logged" icon={MapPin}>
              {areas.length ? <ul className="space-y-3">{areas.map((a) => (
                <li key={a.area}><div className="flex justify-between text-sm"><span>{a.area}</span><span className="text-muted-foreground">{a.count}</span></div>
                  <div className="mt-1 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-coral" style={{ width: `${(a.count / (areas[0]?.count ?? 1)) * 100}%` }} /></div></li>
              ))}</ul> : <p className="text-sm text-muted-foreground">No areas logged yet.</p>}
            </Panel>
          </div>
          <Panel title="Check-in changes" icon={TrendingUp} className="mt-4">
            {trend ? (
              <>
                <p className="mb-3 text-sm text-muted-foreground">Comparing your first and latest of {d.checkins.length} check-ins. Self-reported impressions only.</p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{trend.map((t) => (
                  <div key={t.key} className="rounded-2xl bg-pale-sage p-4"><p className="text-sm text-muted-foreground">{t.label}</p>
                    <p className="font-display text-2xl font-semibold">{t.first} → {t.latest}</p>
                    <p className="text-sm">{t.change === 0 ? "No change" : t.change > 0 ? `Up ${t.change}` : `Down ${Math.abs(t.change)}`}</p></div>
                ))}</div>
                {trend.some((t) => t.key === "comfort" && t.latest <= 2) && <p className="mt-3 rounded-2xl bg-coral-soft p-3 text-sm">Your latest comfort rating is low. If discomfort continues, consider pausing and speaking with a healthcare professional.</p>}
              </>
            ) : <p className="text-sm text-muted-foreground">Complete at least two weekly check-ins to compare them. {d.checkins.length === 1 && "You have one so far."}</p>}
          </Panel>
          {all.product.openedOn && <p className="mt-4 text-sm text-muted-foreground">Bottle opened {diffDays(today, all.product.openedOn)} days ago.</p>}
        </>
      )}
    </>
  );
}