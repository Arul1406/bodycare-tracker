import { useState, type FormEvent } from "react";
import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { CalendarCheck2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, FieldError, PageHeader, Panel, RatingField, SampleBadge } from "@/components/app/common";
import { isFuture, newId, update, useAppData } from "@/lib/store";
import { formatDate, todayKey, weekStart } from "@/lib/dates";
import { METRICS } from "@/lib/insights";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_app/check-in")({
  head: () => pageHead("Weekly check-in", "Rate how your skin felt this week."),
  component: CheckInPage,
});

type Scores = Record<(typeof METRICS)[number]["key"], number>;
const EMPTY: Scores = { smoothness: 0, clarity: 0, comfort: 0, satisfaction: 0 };

function CheckInPage() {
  const d = useAppData();
  const hydrated = useHydrated();
  const [date, setDate] = useState(todayKey());
  const [s, setS] = useState<Scores>(EMPTY);
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const weekOf = date ? weekStart(date) : "";
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!date) next["date"] = "Choose a date."; else if (isFuture(date)) next["date"] = "Date can't be in the future.";
    else if (d.checkins.some((c) => c.weekOf === weekOf)) next["date"] = "You already checked in for this week. Delete that check-in first to replace it.";
    METRICS.forEach((m) => { if (!s[m.key]) next[m.key] = `Rate ${m.label.toLowerCase()}.`; });
    setErr(next);
    if (Object.keys(next).length) return;
    update((x) => ({ ...x, checkins: [...x.checkins, { id: newId(), weekOf, ...s, notes: notes.trim() }] }));
    toast.success("Check-in saved");
    setS(EMPTY); setNotes("");
  };
  const list = [...d.checkins].sort((a, b) => (a.weekOf < b.weekOf ? 1 : -1));
  return (
    <>
      <PageHeader title="Weekly check-in" description="A quick weekly reflection. These are your impressions, not a medical assessment." />
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Panel title="This week" icon={CalendarCheck2}>
          <form onSubmit={submit} noValidate className="space-y-5">
            <div><Label htmlFor="cdate">Any day in the week</Label><Input id="cdate" type="date" max={todayKey()} value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5" aria-describedby="cdate-err" />
              {weekOf && <p className="mt-1 text-xs text-muted-foreground">Week starting {formatDate(weekOf)}</p>}<FieldError id="cdate-err" msg={err["date"]} /></div>
            {METRICS.map((m) => (
              <div key={m.key}><RatingField name={m.key} label={m.label} value={s[m.key]} onChange={(v) => setS((p) => ({ ...p, [m.key]: v }))} /><FieldError id={`${m.key}-err`} msg={err[m.key]} /></div>
            ))}
            <div><Label htmlFor="cnotes">Notes (optional)</Label><Textarea id="cnotes" maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1.5" /></div>
            <p className="text-xs text-muted-foreground">If you notice persistent irritation or discomfort, stop and speak to a healthcare professional.</p>
            <Button type="submit" className="rounded-full">Save check-in</Button>
          </form>
        </Panel>
        <div className="space-y-3">
          {hydrated && list.length ? list.map((c) => (
            <article key={c.id} className="rounded-3xl border border-border bg-card p-5 shadow-soft">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <h3 className="flex min-w-0 flex-wrap items-center gap-2 font-semibold">Week of {formatDate(c.weekOf)} {c.sample && <SampleBadge />}</h3>
                <Button variant="ghost" size="icon" aria-label={`Delete check-in for week of ${formatDate(c.weekOf)}`} onClick={() => { update((x) => ({ ...x, checkins: x.checkins.filter((y) => y.id !== c.id) })); toast("Check-in deleted"); }}><Trash2 className="size-4" /></Button>
              </div>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">{METRICS.map((m) => <div key={m.key} className="rounded-2xl bg-pale-sage px-3 py-2"><dt className="text-muted-foreground">{m.label}</dt><dd className="font-semibold">{c[m.key]}/5</dd></div>)}</dl>
              {c.notes && <p className="mt-2 text-sm">{c.notes}</p>}
            </article>
          )) : <EmptyState icon={CalendarCheck2} title="No check-ins yet" text="Your weekly check-ins will appear here and feed your insights." />}
        </div>
      </div>
    </>
  );
}