import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { Droplets, PackageOpen, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState, FieldError, PageHeader, Panel, SampleBadge } from "@/components/app/common";
import { AREAS, isFuture, newId, PRODUCT_NAME, sortDesc, update, useAppData, type Area } from "@/lib/store";
import { diffDays, formatDate, todayKey } from "@/lib/dates";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_app/tracker")({
  head: () => pageHead("Product tracker", `Log each use of ${PRODUCT_NAME}.`),
  component: Tracker,
});

function nowTime() { const n = new Date(); return `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`; }

function ProductDetails() {
  const d = useAppData();
  const [openedOn, setOpenedOn] = useState(d.product.openedOn);
  const [size, setSize] = useState(d.product.sizeMl === null ? "" : String(d.product.sizeMl));
  const [notes, setNotes] = useState(d.product.notes);
  const [err, setErr] = useState<{ openedOn?: string; size?: string }>({});
  useEffect(() => { setOpenedOn(d.product.openedOn); setSize(d.product.sizeMl === null ? "" : String(d.product.sizeMl)); setNotes(d.product.notes); }, [d.product]);
  const save = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof err = {};
    if (openedOn && isFuture(openedOn)) next.openedOn = "Opened date can't be in the future.";
    const n = size.trim() === "" ? null : Number(size);
    if (n !== null && (!Number.isFinite(n) || n <= 0 || n > 5000)) next.size = "Enter a bottle size between 1 and 5000 ml.";
    setErr(next);
    if (Object.keys(next).length) return;
    update((x) => ({ ...x, product: { openedOn, sizeMl: n, notes: notes.trim() } }));
    toast.success("Product details saved");
  };
  return (
    <Panel title="Your bottle" icon={PackageOpen}>
      <p className="mb-4 font-medium">{PRODUCT_NAME}</p>
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2" noValidate>
        <div><Label htmlFor="opened">Opened on (optional)</Label><Input id="opened" type="date" max={todayKey()} value={openedOn} onChange={(e) => setOpenedOn(e.target.value)} aria-invalid={!!err.openedOn} aria-describedby="opened-err" className="mt-1.5" /><FieldError id="opened-err" msg={err.openedOn} /></div>
        <div><Label htmlFor="size">Bottle size, ml (optional)</Label><Input id="size" inputMode="numeric" value={size} onChange={(e) => setSize(e.target.value)} aria-invalid={!!err.size} aria-describedby="size-err" className="mt-1.5" /><FieldError id="size-err" msg={err.size} /></div>
        <div className="sm:col-span-2"><Label htmlFor="pnotes">Notes</Label><Textarea id="pnotes" maxLength={300} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1.5" placeholder="e.g. batch, where you bought it" /></div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button type="submit" className="rounded-full">Save details</Button>
          {d.product.openedOn && <span className="text-sm text-muted-foreground">Opened {diffDays(todayKey(), d.product.openedOn)} days ago</span>}
        </div>
      </form>
    </Panel>
  );
}

function LogForm() {
  const [date, setDate] = useState(todayKey());
  const [time, setTime] = useState("");
  const [areas, setAreas] = useState<Area[]>([]);
  const [notes, setNotes] = useState("");
  const [err, setErr] = useState<{ date?: string; time?: string; areas?: string }>({});
  useEffect(() => setTime(nowTime()), []);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof err = {};
    if (!date) next.date = "Choose a date."; else if (isFuture(date)) next.date = "You can't log a future use.";
    if (!time) next.time = "Choose a time.";
    if (!areas.length) next.areas = "Pick at least one area.";
    setErr(next);
    if (Object.keys(next).length) return;
    update((x) => ({ ...x, logs: [...x.logs, { id: newId(), date, time, areas, notes: notes.trim() }] }));
    toast.success("Use logged");
    setAreas([]); setNotes(""); setDate(todayKey()); setTime(nowTime());
  };
  return (
    <Panel title="Log a use" icon={Droplets} className="scroll-mt-24">
      <form id="log" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="ldate">Date</Label><Input id="ldate" type="date" max={todayKey()} value={date} onChange={(e) => setDate(e.target.value)} aria-invalid={!!err.date} aria-describedby="ldate-err" className="mt-1.5" /><FieldError id="ldate-err" msg={err.date} /></div>
        <div><Label htmlFor="ltime">Time</Label><Input id="ltime" type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-invalid={!!err.time} aria-describedby="ltime-err" className="mt-1.5" /><FieldError id="ltime-err" msg={err.time} /></div>
        <fieldset className="sm:col-span-2" aria-describedby="areas-err">
          <legend className="mb-2 text-sm font-medium">Areas</legend>
          <div className="flex flex-wrap gap-2">
            {AREAS.map((a) => (
              <label key={a} className="flex cursor-pointer items-center gap-2 rounded-full border border-input bg-card px-3 py-2 text-sm has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-pale-sage">
                <Checkbox checked={areas.includes(a)} onCheckedChange={(c) => setAreas((p) => (c ? [...p, a] : p.filter((x) => x !== a)))} />{a}
              </label>
            ))}
          </div>
          <FieldError id="areas-err" msg={err.areas} />
        </fieldset>
        <div className="sm:col-span-2"><Label htmlFor="lnotes">Notes (optional)</Label><Textarea id="lnotes" maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1.5" /><p className="mt-1 text-xs text-muted-foreground">{notes.length}/500</p></div>
        <div className="sm:col-span-2"><Button type="submit" className="rounded-full">Save log</Button></div>
      </form>
    </Panel>
  );
}

function Tracker() {
  const d = useAppData();
  const hydrated = useHydrated();
  const logs = sortDesc(d.logs);
  return (
    <>
      <PageHeader title="Product tracker" description="Record each time you use your body wash. You decide when and how often." />
      <div className="grid gap-4 lg:grid-cols-2"><LogForm /><ProductDetails /></div>
      <Panel title={`History (${logs.length})`} className="mt-4">
        {hydrated && logs.length ? (
          <ul className="divide-y divide-border">
            {logs.map((l) => (
              <li key={l.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-medium">{formatDate(l.date)} · {l.time} {l.sample && <SampleBadge />}</p>
                  <p className="text-sm text-muted-foreground">{l.areas.join(", ")}{l.notes ? ` — ${l.notes}` : ""}</p>
                </div>
                <Button variant="ghost" size="icon" aria-label={`Delete log from ${formatDate(l.date)}`} onClick={() => { update((x) => ({ ...x, logs: x.logs.filter((y) => y.id !== l.id) })); toast("Log deleted"); }}><Trash2 className="size-4" /></Button>
              </li>
            ))}
          </ul>
        ) : <EmptyState icon={Droplets} title="No uses logged" text="Your history will appear here after you save your first log." />}
      </Panel>
    </>
  );
}