import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { BarChart3, BookHeart, CalendarCheck2, Droplets, Leaf, ListChecks, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { PRODUCT_NAME, update, withSample } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => pageHead("Private body care routine tracker", `Log your ${PRODUCT_NAME} routine, keep a private journal and see insights from your own entries.`),
  component: Landing,
});

const FEATURES = [
  { icon: Droplets, title: "Product tracker", text: "Log each use, the areas you washed and any notes." },
  { icon: ListChecks, title: "Your own routine", text: "Pick the days and steps that suit you. We never set a schedule." },
  { icon: BookHeart, title: "Private journal", text: "Write notes and attach optional photos kept only on this device." },
  { icon: CalendarCheck2, title: "Weekly check-in", text: "Rate smoothness, comfort and satisfaction once a week." },
  { icon: BarChart3, title: "Honest insights", text: "Charts calculated only from what you actually logged." },
  { icon: Lock, title: "Your data, your device", text: "No account. Export to JSON or delete everything any time." },
];

function Landing() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <span className="flex items-center gap-2 font-display text-xl font-semibold">
          <span className="grid size-9 place-items-center rounded-2xl bg-primary text-primary-foreground"><Leaf className="size-5" aria-hidden /></span>BodyCare
        </span>
        <Button asChild variant="ghost" className="rounded-full"><Link to="/dashboard">Open app</Link></Button>
      </header>
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-8 md:grid-cols-[1.1fr_1fr] md:pt-16">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-pale-sage px-3 py-1 text-sm font-medium text-secondary-foreground">Independent tracker · not official Be Bodywise</p>
            <h1 className="text-4xl font-semibold leading-[1.05] md:text-6xl">A calm, private log for your body care routine.</h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">Track how you use the {PRODUCT_NAME}, plan the schedule you choose, and notice patterns in your own notes over time.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full"><Link to="/dashboard">Start tracking</Link></Button>
              <Button size="lg" variant="outline" className="rounded-full" onClick={() => { update((d) => withSample(d)); void navigate({ to: "/dashboard" }); }}>Explore with sample data</Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Sample entries are clearly labelled and can be removed in one click.</p>
          </div>
          <div aria-hidden className="relative mx-auto aspect-square w-full max-w-md">
            <div className="absolute inset-6 rounded-[3rem] bg-pale-sage" />
            <div className="absolute right-0 top-0 size-40 rounded-full bg-coral-soft" />
            <div className="absolute inset-x-12 top-16 rounded-3xl bg-card p-5 shadow-soft">
              <p className="text-sm text-muted-foreground">This week</p>
              <p className="font-display text-4xl font-semibold">3 uses</p>
              <div className="mt-4 flex h-20 items-end gap-2">{[30, 55, 40, 70, 50, 85, 60].map((h, i) => <div key={i} className="flex-1 rounded-full bg-sage" style={{ height: `${h}%` }} />)}</div>
            </div>
            <div className="absolute bottom-10 left-4 rounded-3xl bg-card px-5 py-4 shadow-soft"><p className="text-sm font-medium">Comfort check-in</p><p className="text-coral-strong">4 / 5 · illustration</p></div>
          </div>
        </section>
        <section className="bg-card py-16" aria-labelledby="features">
          <div className="mx-auto max-w-6xl px-5">
            <h2 id="features" className="text-3xl font-semibold">Everything in one gentle place</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-3xl bg-background p-6">
                  <Icon className="size-6 text-primary" aria-hidden />
                  <h3 className="mt-3 text-lg font-semibold">{title}</h3>
                  <p className="mt-1 text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-5 py-14">
          <div className="flex gap-4 rounded-3xl border border-border bg-pale-sage p-6">
            <ShieldCheck className="size-6 shrink-0 text-primary" aria-hidden />
            <p className="text-sm text-secondary-foreground">BodyCare Tracker is an independent personal log and is not affiliated with Be Bodywise or Mosaic Wellness. It does not diagnose, treat or promise any result, and it does not tell you how often to use a product. Follow the product label and ask a healthcare professional about any skin concern.</p>
          </div>
        </section>
      </main>
    </div>
  );
}