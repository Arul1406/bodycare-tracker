import { useRef, useState, type FormEvent } from "react";
import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { BookHeart, ImagePlus, Lock, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState, FieldError, PageHeader, Panel, RatingField, SampleBadge } from "@/components/app/common";
import { isFuture, newId, sortDesc, update, useAppData, type JournalEntry } from "@/lib/store";
import { formatDate, todayKey } from "@/lib/dates";
import { shrinkImage } from "@/lib/photo";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/_app/journal")({
  head: () => pageHead("Progress journal", "Private notes and optional photos, stored only on this device."),
  component: Journal,
});

function Journal() {
  const d = useAppData();
  const hydrated = useHydrated();
  const [date, setDate] = useState(todayKey());
  const [skinFeel, setSkinFeel] = useState(0);
  const [comfort, setComfort] = useState(0);
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState<string>();
  const [err, setErr] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  const pick = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setErr((e) => ({ ...e, photo: "Choose an image file." })); return; }
    if (f.size > 10 * 1024 * 1024) { setErr((e) => ({ ...e, photo: "Image must be under 10 MB." })); return; }
    try { setPhoto(await shrinkImage(f)); setErr(({ photo: _p, ...rest }) => rest); } catch { setErr((e) => ({ ...e, photo: "That image couldn't be read." })); }
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!date) next["date"] = "Choose a date."; else if (isFuture(date)) next["date"] = "Date can't be in the future.";
    if (!skinFeel) next["skinFeel"] = "Rate how your skin felt.";
    if (!comfort) next["comfort"] = "Rate your comfort.";
    if (!notes.trim() && !photo) next["notes"] = "Add a note or a photo.";
    setErr(next);
    if (Object.keys(next).length) return;
    const entry: JournalEntry = { id: newId(), date, skinFeel, comfort, notes: notes.trim(), ...(photo ? { photo } : {}) };
    if (!update((x) => ({ ...x, journal: [...x.journal, entry] }))) { toast.error("Your browser storage is full. Remove some photos or export and delete older entries."); return; }
    toast.success("Journal entry saved");
    setSkinFeel(0); setComfort(0); setNotes(""); setPhoto(undefined); setDate(todayKey());
    if (fileRef.current) fileRef.current.value = "";
  };
  const entries = sortDesc(d.journal);
  return (
    <>
      <PageHeader title="Progress journal" description="How your skin feels, in your own words." />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <Panel title="New entry" icon={BookHeart}>
          <form onSubmit={submit} noValidate className="space-y-5">
            <div><Label htmlFor="jdate">Date</Label><Input id="jdate" type="date" max={todayKey()} value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5" aria-describedby="jdate-err" /><FieldError id="jdate-err" msg={err["date"]} /></div>
            <div><RatingField name="skinFeel" label="How did your skin feel?" value={skinFeel} onChange={setSkinFeel} /><FieldError id="sf-err" msg={err["skinFeel"]} /></div>
            <div><RatingField name="comfort" label="Comfort (no tightness or discomfort)" value={comfort} onChange={setComfort} /><FieldError id="cf-err" msg={err["comfort"]} /></div>
            <div><Label htmlFor="jnotes">Notes</Label><Textarea id="jnotes" maxLength={1000} rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1.5" aria-describedby="jnotes-err" /><FieldError id="jnotes-err" msg={err["notes"]} /></div>
            <div>
              <p className="text-sm font-medium">Photo (optional)</p>
              <p className="mb-2 flex items-center gap-1 text-xs text-muted-foreground"><Lock className="size-3" aria-hidden />Stays in this browser only. Never uploaded.</p>
              {photo ? (
                <div className="relative inline-block"><img src={photo} alt="Selected journal photo preview" className="h-32 rounded-2xl object-cover" /><Button type="button" size="icon" variant="secondary" className="absolute right-1 top-1 size-8 rounded-full" aria-label="Remove photo" onClick={() => { setPhoto(undefined); if (fileRef.current) fileRef.current.value = ""; }}><X className="size-4" /></Button></div>
              ) : (
                <Button type="button" variant="outline" className="rounded-full" onClick={() => fileRef.current?.click()}><ImagePlus className="size-4" aria-hidden />Add photo</Button>
              )}
              <input ref={fileRef} type="file" accept="image/*" className="sr-only" aria-label="Choose photo" tabIndex={-1} onChange={(e) => void pick(e.target.files?.[0])} />
              <FieldError id="photo-err" msg={err["photo"]} />
            </div>
            <Button type="submit" className="rounded-full">Save entry</Button>
          </form>
        </Panel>
        <div className="space-y-3">
          {hydrated && entries.length ? entries.map((j) => (
            <article key={j.id} className="rounded-3xl border border-border bg-card p-5 shadow-soft">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <div className="min-w-0"><h3 className="flex flex-wrap items-center gap-2 font-semibold">{formatDate(j.date)} {j.sample && <SampleBadge />}</h3><p className="text-sm text-muted-foreground">Skin feel {j.skinFeel}/5 · Comfort {j.comfort}/5</p></div>
                <Button variant="ghost" size="icon" aria-label={`Delete entry from ${formatDate(j.date)}`} onClick={() => { update((x) => ({ ...x, journal: x.journal.filter((y) => y.id !== j.id) })); toast("Entry deleted"); }}><Trash2 className="size-4" /></Button>
              </div>
              {j.notes && <p className="mt-2 whitespace-pre-wrap text-sm">{j.notes}</p>}
              {j.photo && <img src={j.photo} alt={`Journal photo from ${formatDate(j.date)}`} loading="lazy" className="mt-3 max-h-64 rounded-2xl object-cover" />}
            </article>
          )) : <EmptyState icon={BookHeart} title="Your journal is empty" text="Entries you write are private and saved only in this browser." />}
        </div>
      </div>
    </>
  );
}