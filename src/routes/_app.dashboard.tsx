import { createFileRoute, Link } from "@tanstack/react-router";
import { BookHeart, CalendarCheck2, CheckCircle2, Circle, Droplets, Sparkles } from "lucide-react";
import { useHydrated } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, Panel, SampleBadge, Stat } from "@/components/app/common";
import { hasSample, PRODUCT_NAME, sortDesc, update, useAppData, withSample, withoutSample } from "@/lib/store";
import { addDays, formatDate, parseKey, todayKey, WEEKDAYS, weekStart } from "@/lib/dates";
import { adherence, currentStreak, usesInLastDays } from "@/lib/insights";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => pageHead("Dashboard", "Today's routine status, streak and recent entries."),
  component: Dashboard,
});

function Dashboard() {
  const d = useAppData();
  const hydrated = useHydrated();
  const today = todayKey();
  const loggedToday = d.logs.some((l) => l.date === today);
  const plannedToday = d.routine.days.includes(new Date().getDay());
  const adh = adherence(d.logs, d.routine.days, today);
  const thisWeekCheckin = d.checkins.some((c) => c.weekOf === weekStart(today));
  let nextPlanned: string | null = null;
  for (let i = 1; i <= 7 && d.routine.days.length; i++) { const k = addDays(today, i); if (d.routine.days.includes(parseKey(k).getDay())) { nextPlanned = k; break; } }
  const recent = sortDesc(d.logs).slice(0, 4);
  const empty = !d.logs.length && !d.journal.length && !d.checkins.length;
  if (!hydrated) return <PageHeader title="Dashboard" />;

  return (
    <>
      <PageHeader title={d.profile.name ? `Hello, ${d.profile.name}` : "Your dashboard"} description={`Tracking ${PRODUCT_NAME}`} />
      {hasSample(d) && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-coral-soft px-5 py-4 text-sm">
          <span><strong>You're viewing sample data.</strong> Entries marked "Sample data" aren't yours.</span>
          <Button size="sm" variant="outline" className="rounded-full" onClick={() => update(withoutSample)}>Remove sample data</Button>
        </div>
      )}
      {empty && (
        <div className="mb-6">
          <EmptyState icon={Sparkles} title="Nothing logged yet" text="Set up your routine and log your first use. Or explore the app with clearly labelled sample entries."
            action={<div className="flex flex-wrap justify-center gap-2"><Button asChild className="rounded-full"><Link to="/routine">Plan my routine</Link></Button><Button variant="outline" className="rounded-full" onClick={() => update((x) => withSample(x))}>Load sample data</Button></div>} />
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <Panel title="Today" icon={Droplets} className="bg-primary text-primary-foreground [&_h2_svg]:text-primary-foreground">
          <p className="text-primary-foreground/85">{formatDate(today)}</p>
          <p className="mt-3 flex items-center gap-2 text-xl font-semibold">
            {loggedToday ? <CheckCircle2 aria-hidden /> : <Circle aria-hidden />}
            {loggedToday ? "Logged today" : plannedToday ? "Planned for today, not logged yet" : d.routine.days.length ? "Not a planned day" : "No routine planned"}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild variant="secondary" className="rounded-full"><Link to="/tracker" hash="log">{loggedToday ? "Log another use" : "Log today's use"}</Link></Button>
            {!d.routine.days.length && <Button asChild variant="ghost" className="rounded-full text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><Link to="/routine">Choose my days</Link></Button>}
          </div>
          {nextPlanned && <p className="mt-4 text-sm text-primary-foreground/85">Next planned day: {formatDate(nextPlanned)}</p>}
        </Panel>
        <Panel title="Weekly check-in" icon={CalendarCheck2}>
          {thisWeekCheckin ? <p className="text-muted-foreground">Done for this week. Nice work keeping notes.</p> : <p className="text-muted-foreground">You haven't checked in this week yet.</p>}
          <Button asChild variant={thisWeekCheckin ? "outline" : "default"} className="mt-4 rounded-full"><Link to="/check-in">{thisWeekCheckin ? "View check-ins" : "Check in now"}</Link></Button>
        </Panel>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Uses, last 7 days" value={usesInLastDays(d.logs, today, 7)} />
        <Stat label="Current streak" value={`${currentStreak(d.logs, today)} d`} hint="Consecutive days logged" />
        <Stat label="Planned days met" value={adh.pct === null ? "—" : `${adh.pct}%`} hint={adh.pct === null ? "Plan a routine to see this" : `${adh.done} of ${adh.planned}, last 28 days`} />
        <Stat label="Journal entries" value={d.journal.length} />
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Panel title="Recent uses" icon={Droplets}>
          {recent.length ? (
            <ul className="divide-y divide-border">{recent.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-2 py-3 text-sm"><span>{formatDate(l.date)} · {l.time}<span className="block text-muted-foreground">{l.areas.join(", ")}</span></span>{l.sample && <SampleBadge />}</li>
            ))}</ul>
          ) : <p className="text-sm text-muted-foreground">No uses logged yet.</p>}
          <Link to="/tracker" className="mt-3 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">See full history</Link>
        </Panel>
        <Panel title="Your routine" icon={BookHeart}>
          {d.routine.days.length ? (
            <>
              <div className="flex flex-wrap gap-1.5">{WEEKDAYS.map((w, i) => <span key={w} className={`rounded-full px-3 py-1 text-xs font-medium ${d.routine.days.includes(i) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{w}</span>)}</div>
              <p className="mt-3 text-sm text-muted-foreground">{d.routine.timeOfDay} · {d.routine.steps.length} step{d.routine.steps.length === 1 ? "" : "s"}</p>
            </>
          ) : <p className="text-sm text-muted-foreground">You haven't chosen any days yet.</p>}
          <Link to="/routine" className="mt-3 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline">Edit routine</Link>
        </Panel>
      </div>
    </>
  );
}