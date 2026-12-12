import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, Info, ListChecks, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FieldError, PageHeader, Panel } from "@/components/app/common";
import { update, useAppData, type Routine } from "@/lib/store";
import { WEEKDAYS } from "@/lib/dates";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/routine")({
  head: () => pageHead("Routine planner", "Choose your own days, time and steps."),
  component: RoutinePage,
});

const TIMES: Routine["timeOfDay"][] = ["Morning", "Evening", "Flexible"];

function RoutinePage() {
  const d = useAppData();
  const [r, setR] = useState<Routine>(d.routine);
  const [step, setStep] = useState("");
  const [err, setErr] = useState<string>();
  useEffect(() => setR(d.routine), [d.routine]);
  const toggleDay = (i: number) => setR((p) => ({ ...p, days: p.days.includes(i) ? p.days.filter((x) => x !== i) : [...p.days, i].sort() }));
  const addStep = () => {
    const s = step.trim();
    if (!s) { setErr("Write a step before adding it."); return; }
    if (r.steps.length >= 10) { setErr("Up to 10 steps."); return; }
    setErr(undefined); setR((p) => ({ ...p, steps: [...p.steps, s.slice(0, 80)] })); setStep("");
  };
  const move = (i: number, dir: -1 | 1) => setR((p) => {
    const steps = [...p.steps]; const j = i + dir; const a = steps[i]; const b = steps[j];
    if (a === undefined || b === undefined) return p;
    steps[i] = b; steps[j] = a; return { ...p, steps };
  });
  const save = (e: FormEvent) => { e.preventDefault(); update((x) => ({ ...x, routine: { ...r, notes: r.notes.trim() } })); toast.success("Routine saved"); };
  return (
    <>
      <PageHeader title="Routine planner" description="Build the routine that works for you." />
      <div className="mb-4 flex gap-3 rounded-3xl bg-pale-sage p-4 text-sm text-secondary-foreground"><Info className="size-5 shrink-0" aria-hidden />This app doesn't recommend how often to use any product. Choose your own schedule, follow the product label, and check with a healthcare professional if you're unsure.</div>
      <form onSubmit={save} className="grid gap-4 lg:grid-cols-2">
        <Panel title="Days and time">
          <fieldset><legend className="mb-2 text-sm font-medium">Planned days</legend>
            <div className="flex flex-wrap gap-2">{WEEKDAYS.map((w, i) => (
              <button key={w} type="button" aria-pressed={r.days.includes(i)} onClick={() => toggleDay(i)} className={cn("h-11 min-w-12 rounded-2xl border px-3 text-sm font-medium transition-colors", r.days.includes(i) ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card hover:bg-pale-sage")}>{w}</button>
            ))}</div>
            <p className="mt-2 text-xs text-muted-foreground">{r.days.length ? `${r.days.length} day(s) selected` : "No days selected — that's fine, you can still log any day."}</p>
          </fieldset>
          <fieldset className="mt-5"><legend className="mb-2 text-sm font-medium">Preferred time</legend>
            <div className="flex flex-wrap gap-2">{TIMES.map((t) => (
              <button key={t} type="button" aria-pressed={r.timeOfDay === t} onClick={() => setR((p) => ({ ...p, timeOfDay: t }))} className={cn("h-11 rounded-2xl border px-4 text-sm font-medium", r.timeOfDay === t ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card hover:bg-pale-sage")}>{t}</button>
            ))}</div>
          </fieldset>
          <div className="mt-5"><Label htmlFor="rnotes">Notes</Label><Textarea id="rnotes" maxLength={300} value={r.notes} onChange={(e) => setR((p) => ({ ...p, notes: e.target.value }))} className="mt-1.5" /></div>
        </Panel>
        <Panel title="Steps" icon={ListChecks}>
          <div className="flex gap-2">
            <div className="flex-1"><Label htmlFor="step" className="sr-only">New step</Label><Input id="step" value={step} maxLength={80} placeholder="e.g. Rinse with lukewarm water" onChange={(e) => setStep(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addStep(); } }} aria-describedby="step-err" /></div>
            <Button type="button" variant="secondary" onClick={addStep}><Plus className="size-4" aria-hidden />Add</Button>
          </div>
          <FieldError id="step-err" msg={err} />
          {r.steps.length ? (
            <ol className="mt-4 space-y-2">{r.steps.map((s, i) => (
              <li key={`${s}-${i}`} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-2xl bg-background px-3 py-2">
                <span className="grid size-7 place-items-center rounded-full bg-pale-sage text-xs font-semibold">{i + 1}</span>
                <span className="min-w-0 break-words text-sm">{s}</span>
                <span className="flex">
                  <Button type="button" size="icon" variant="ghost" aria-label={`Move "${s}" up`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="size-4" /></Button>
                  <Button type="button" size="icon" variant="ghost" aria-label={`Move "${s}" down`} disabled={i === r.steps.length - 1} onClick={() => move(i, 1)}><ArrowDown className="size-4" /></Button>
                  <Button type="button" size="icon" variant="ghost" aria-label={`Remove "${s}"`} onClick={() => setR((p) => ({ ...p, steps: p.steps.filter((_, j) => j !== i) }))}><X className="size-4" /></Button>
                </span>
              </li>
            ))}</ol>
          ) : <p className="mt-4 text-sm text-muted-foreground">No steps yet. Add the steps you follow in your own words.</p>}
        </Panel>
        <div className="lg:col-span-2"><Button type="submit" size="lg" className="rounded-full">Save routine</Button></div>
      </form>
    </>
  );
}