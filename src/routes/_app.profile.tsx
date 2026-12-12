import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Download, ShieldCheck, Trash2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { FieldError, PageHeader, Panel } from "@/components/app/common";
import { GOALS, getData, hasSample, resetAll, update, useAppData, withSample, withoutSample } from "@/lib/store";
import { todayKey } from "@/lib/dates";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/profile")({
  head: () => pageHead("Profile & privacy", "Your profile, data export and deletion."),
  component: ProfilePage,
});

function ProfilePage() {
  const d = useAppData();
  const navigate = useNavigate();
  const [name, setName] = useState(d.profile.name);
  const [goals, setGoals] = useState<string[]>(d.profile.goals);
  const [err, setErr] = useState<string>();
  useEffect(() => { setName(d.profile.name); setGoals(d.profile.goals); }, [d.profile]);
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (name.trim().length > 40) { setErr("Keep your name under 40 characters."); return; }
    setErr(undefined);
    update((x) => ({ ...x, profile: { name: name.trim(), goals } }));
    toast.success("Profile saved");
  };
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(getData(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `bodycare-tracker-${todayKey()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast.success("Export downloaded");
  };
  const photos = d.journal.filter((j) => j.photo).length;
  return (
    <>
      <PageHeader title="Profile & privacy" description="No account, no server. Everything lives in this browser." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Profile" icon={UserRound}>
          <form onSubmit={save} noValidate className="space-y-4">
            <div><Label htmlFor="pname">Display name (optional)</Label><Input id="pname" value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5" aria-describedby="pname-err" /><FieldError id="pname-err" msg={err} /></div>
            <fieldset><legend className="mb-2 text-sm font-medium">What you'd like to track</legend>
              <div className="flex flex-wrap gap-2">{GOALS.map((g) => (
                <button key={g} type="button" aria-pressed={goals.includes(g)} onClick={() => setGoals((p) => (p.includes(g) ? p.filter((x) => x !== g) : [...p, g]))} className={cn("rounded-full border px-3 py-2 text-sm", goals.includes(g) ? "border-primary bg-pale-sage font-medium text-secondary-foreground" : "border-input bg-card")}>{g}</button>
              ))}</div></fieldset>
            <Button type="submit" className="rounded-full">Save profile</Button>
          </form>
        </Panel>
        <Panel title="Your data" icon={ShieldCheck}>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            <li className="rounded-2xl bg-pale-sage p-3">Uses: <strong>{d.logs.length}</strong></li>
            <li className="rounded-2xl bg-pale-sage p-3">Journal: <strong>{d.journal.length}</strong></li>
            <li className="rounded-2xl bg-pale-sage p-3">Check-ins: <strong>{d.checkins.length}</strong></li>
            <li className="rounded-2xl bg-pale-sage p-3">Photos: <strong>{photos}</strong></li>
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">Data is saved in this browser's local storage. Clearing your browser data removes it. Photos are included in the export.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={exportJson} className="rounded-full"><Download className="size-4" aria-hidden />Export JSON</Button>
            {hasSample(d)
              ? <Button variant="outline" className="rounded-full" onClick={() => { update(withoutSample); toast("Sample data removed"); }}>Remove sample data</Button>
              : <Button variant="outline" className="rounded-full" onClick={() => { update((x) => withSample(x)); toast("Sample data added"); }}>Load sample data</Button>}
            <AlertDialog>
              <AlertDialogTrigger asChild><Button variant="destructive" className="rounded-full"><Trash2 className="size-4" aria-hidden />Delete all data</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader><AlertDialogTitle>Delete all your data?</AlertDialogTitle>
                  <AlertDialogDescription>This permanently removes your logs, journal, photos, check-ins, routine and settings from this browser. Export first if you want a copy.</AlertDialogDescription></AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { resetAll(); toast.success("All data deleted"); void navigate({ to: "/dashboard" }); }}>Delete everything</AlertDialogAction></AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </Panel>
      </div>
      <Panel title="About this app" className="mt-4">
        <p className="text-sm text-muted-foreground">BodyCare Tracker is an independent tool and is not made by, endorsed by or affiliated with Be Bodywise or Mosaic Wellness. It does not give medical advice, diagnose or treat any condition, guarantee results, or recommend how often to use a product.</p>
      </Panel>
    </>
  );
}