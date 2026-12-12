import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 grid grid-cols-[minmax(0,1fr)] gap-3 sm:flex sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold text-foreground md:text-4xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-muted-foreground">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Panel({ children, className, title, icon: Icon }: { children: ReactNode; className?: string; title?: string; icon?: LucideIcon }) {
  return (
    <section className={cn("rounded-3xl border border-border bg-card p-5 shadow-soft md:p-6", className)}>
      {title && (
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          {Icon && <Icon className="size-5 text-primary" aria-hidden />}
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-sage bg-pale-sage/60 px-6 py-10 text-center">
      <span className="mb-3 grid size-12 place-items-center rounded-2xl bg-card text-primary"><Icon className="size-6" aria-hidden /></span>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SampleBadge() {
  return <span className="rounded-full bg-coral-soft px-2 py-0.5 text-xs font-medium text-coral-strong">Sample data</span>;
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string | undefined }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-soft">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold text-foreground">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

const DEFAULT_LABELS = ["Very low", "Low", "Okay", "Good", "Very good"];
export function RatingField({ label, value, onChange, labels = DEFAULT_LABELS, name }: { label: string; value: number; onChange: (v: number) => void; labels?: string[]; name: string }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div role="radiogroup" aria-label={label} className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} – ${labels[n - 1] ?? ""}`} name={name}
            onClick={() => onChange(n)}
            className={cn(
              "size-11 rounded-2xl border text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              value === n ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card hover:bg-pale-sage",
            )}
          >{n}</button>
        ))}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{value ? labels[value - 1] : "Choose 1–5"}</p>
    </fieldset>
  );
}

export function FieldError({ id, msg }: { id: string; msg?: string | undefined }) {
  if (!msg) return null;
  return <p id={id} role="alert" className="mt-1 text-sm text-destructive">{msg}</p>;
}