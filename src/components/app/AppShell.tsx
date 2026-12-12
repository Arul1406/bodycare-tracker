import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { BarChart3, Bell, BookHeart, CalendarCheck2, Droplets, LayoutDashboard, ListChecks, Menu, UserRound, Leaf } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { getData } from "@/lib/store";
import { todayKey } from "@/lib/dates";
import { cn } from "@/lib/utils";

export const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/tracker", label: "Product tracker", icon: Droplets },
  { to: "/routine", label: "Routine planner", icon: ListChecks },
  { to: "/journal", label: "Progress journal", icon: BookHeart },
  { to: "/check-in", label: "Weekly check-in", icon: CalendarCheck2 },
  { to: "/insights", label: "Insights", icon: BarChart3 },
  { to: "/reminders", label: "Reminders", icon: Bell },
  { to: "/profile", label: "Profile & privacy", icon: UserRound },
] as const;
const MOBILE = ["/dashboard", "/tracker", "/journal", "/insights"];

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold">
      <span className="grid size-9 place-items-center rounded-2xl bg-primary text-primary-foreground"><Leaf className="size-5" aria-hidden /></span>
      BodyCare
    </Link>
  );
}

function ReminderWatcher() {
  useEffect(() => {
    const check = () => {
      const { reminders } = getData();
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const fire = (key: string, title: string, body: string) => {
        const k = `bodycare-fired:${key}:${todayKey()}`;
        if (sessionStorage.getItem(k)) return;
        sessionStorage.setItem(k, "1");
        toast(title, { description: body });
        if (reminders.notify && "Notification" in window && Notification.permission === "granted") new Notification(title, { body });
      };
      if (reminders.enabled && reminders.days.includes(now.getDay()) && hhmm === reminders.time)
        fire("routine", "Routine reminder", "It's the time you picked for your body care routine.");
      if (reminders.checkInEnabled && now.getDay() === reminders.checkInDay && hhmm === reminders.time)
        fire("checkin", "Weekly check-in", "Take a minute to record how your skin felt this week.");
    };
    check();
    const t = window.setInterval(check, 20000);
    return () => window.clearInterval(t);
  }, []);
  return null;
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const current = NAV.find((n) => n.to === path);
  return (
    <div className="min-h-screen bg-background">
      <ReminderWatcher />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-card focus:px-4 focus:py-2">Skip to content</a>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar p-5 lg:flex" aria-label="Main navigation">
        <Brand />
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent" activeProps={{ className: "bg-card text-primary shadow-soft", "aria-current": "page" }}>
              <Icon className="size-5" aria-hidden />{label}
            </Link>
          ))}
        </nav>
        <p className="text-xs leading-relaxed text-muted-foreground">Independent tracker. Not affiliated with Be Bodywise or Mosaic Wellness.</p>
      </aside>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:px-8">
            <div className="lg:hidden"><Brand /></div>
            <p className="hidden truncate text-sm text-muted-foreground lg:block">{current?.label ?? ""}</p>
            <Button asChild size="sm" className="rounded-full"><Link to="/tracker" hash="log">Log use</Link></Button>
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 pb-28 pt-6 md:px-8 lg:pb-12">{children}
          <p className="mt-12 text-xs text-muted-foreground">BodyCare Tracker is an independent personal log. It is not official Be Bodywise or Mosaic Wellness software and does not provide medical diagnosis, treatment or guaranteed results. Follow the product label and talk to a healthcare professional about skin concerns.</p>
        </main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Mobile navigation">
        {NAV.filter((n) => MOBILE.includes(n.to)).map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground" activeProps={{ className: "text-primary", "aria-current": "page" }}>
            <Icon className="size-5" aria-hidden />{label.split(" ").pop()}
          </Link>
        ))}
        <button type="button" onClick={() => setOpen(true)} className={cn("flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground")} aria-haspopup="dialog">
          <Menu className="size-5" aria-hidden />More
        </button>
      </nav>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="rounded-t-3xl">
          <SheetHeader><SheetTitle>All sections</SheetTitle></SheetHeader>
          <nav className="grid grid-cols-2 gap-2 p-4" aria-label="All sections">
            {NAV.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-2xl bg-pale-sage px-3 py-3 text-sm font-medium" activeProps={{ className: "ring-2 ring-primary" }}>
                <Icon className="size-4 text-primary" aria-hidden />{label}
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}