import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bell, Info } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { FieldError, PageHeader, Panel } from "@/components/app/common";
import { update, useAppData, type Reminders } from "@/lib/store";
import { WEEKDAYS } from "@/lib/dates";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/reminders")({
  head: () => pageHead("Reminders", "Gentle reminders on the days you choose."),
  component: RemindersPage,
});

function RemindersPage() {
  const d = useAppData();
  const [r, setR] = useState<Reminders>(d.reminders);
  const [err, setErr] = useState<string>();
  useEffect(() => setR(d.reminders), [d.reminders]);
  const set = <K extends keyof Reminders>(k: K, v: Reminders[K]) => setR((p) => ({ ...p, [k]: v }));
  const toggleNotify = async (on: boolean) => {
    if (!on) { set("notify", false); return; }
    if (!("Notification" in window)) { toast.error("This browser doesn't support notifications."); return; }
    const perm = await Notification.requestPermission();
    if (perm === "granted") set("notify", true); else toast.error("Notifications were blocked. You'll still see in-app reminders.");
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    if ((r.enabled || r.checkInEnabled) && !/^\d{2}:\d{2}$/.test(r.time)) { setErr("Choose a reminder time."); return; }
    if (r.enabled && !r.days.length) { setErr("Pick at least one day for routine reminders, or turn them off."); return; }
    setErr(undefined);
    update((x) => ({ ...x, reminders: r }));
    toast.success("Reminder settings saved");
  };
  return (
    <>
      <PageHeader title="Reminders" description="You choose if, when and on which days." />
      <div className="mb-4 flex gap-3 rounded-3xl bg-pale-sage p-4 text-sm text-secondary-foreground"><Info className="size-5 shrink-0" aria-hidden />Reminders appear while BodyCare Tracker is open in a browser tab. There's no server, so nothing is sent when the app is closed.</div>
      <form onSubmit={save} className="grid gap-4 lg:grid-cols-2" noValidate>
        <Panel title="Routine reminder" icon={Bell}>
          <div className="flex items-center justify-between gap-3"><Label htmlFor="ren">Remind me on my chosen days</Label><Switch id="ren" checked={r.enabled} onCheckedChange={(v) => set("enabled", v)} /></div>
          <div className="mt-4"><Label htmlFor="rtime">Time</Label><Input id="rtime" type="time" value={r.time} onChange={(e) => set("time", e.target.value)} className="mt-1.5 max-w-40" /></div>
          <fieldset className="mt-4"><legend className="mb-2 text-sm font-medium">Days</legend>
            <div className="flex flex-wrap gap-2">{WEEKDAYS.map((w, i) => (
              <button key={w} type="button" aria-pressed={r.days.includes(i)} onClick={() => set("days", r.days.includes(i) ? r.days.filter((x) => x !== i) : [...r.days, i].sort())} className={cn("h-11 min-w-12 rounded-2xl border px-3 text-sm font-medium", r.days.includes(i) ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card hover:bg-pale-sage")}>{w}</button>
            ))}</div>
            {d.routine.days.length > 0 && <Button type="button" variant="link" className="px-0" onClick={() => set("days", d.routine.days)}>Use my routine days</Button>}
          </fieldset>
        </Panel>
        <Panel title="Weekly check-in & alerts">
          <div className="flex items-center justify-between gap-3"><Label htmlFor="cen">Weekly check-in reminder</Label><Switch id="cen" checked={r.checkInEnabled} onCheckedChange={(v) => set("checkInEnabled", v)} /></div>
          <div className="mt-4"><Label htmlFor="cday">Check-in day</Label>
            <select id="cday" value={r.checkInDay} onChange={(e) => set("checkInDay", Number(e.target.value))} className="mt-1.5 block h-10 rounded-md border border-input bg-card px-3 text-sm">
              {WEEKDAYS.map((w, i) => <option key={w} value={i}>{w}</option>)}
            </select></div>
          <div className="mt-6 flex items-center justify-between gap-3"><Label htmlFor="nen">Browser notifications</Label><Switch id="nen" checked={r.notify} onCheckedChange={(v) => void toggleNotify(v)} /></div>
          <Button type="button" variant="outline" className="mt-6 rounded-full" onClick={() => { toast("Test reminder", { description: "This is how a reminder will look." }); if (r.notify && "Notification" in window && Notification.permission === "granted") new Notification("Test reminder", { body: "BodyCare Tracker" }); }}>Send test reminder</Button>
        </Panel>
        <div className="lg:col-span-2"><FieldError id="rem-err" msg={err} /><Button type="submit" size="lg" className="mt-2 rounded-full">Save reminders</Button></div>
      </form>
    </>
  );
}