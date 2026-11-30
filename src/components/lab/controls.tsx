import { useState, type ReactNode } from "react";
import { Check, Copy, ShieldAlert, ShieldCheck } from "lucide-react";

/** Native radio'lar: strelka tugmalari, Tab va ekran o'quvchilar bepul ishlaydi. */
export function Segmented<T extends string>({
  name, label, value, onChange, options, full = false,
}: {
  name: string; label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; full?: boolean;
}) {
  return (
    <fieldset className={`${full ? "flex w-full md:inline-flex md:w-auto" : "inline-flex"} gap-1 rounded-md bg-subtle p-1`}>
      <legend className="sr-only">{label}</legend>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <label
            key={o.value}
            className={`${full ? "flex-1 md:flex-none" : ""} flex min-h-10 cursor-pointer select-none items-center justify-center whitespace-nowrap rounded-[6px] px-3.5 text-xs font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
              on ? "bg-surface text-fg shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-muted hover:text-fg"
            }`}
          >
            <input type="radio" name={name} value={o.value} checked={on} onChange={() => onChange(o.value)} className="sr-only" />
            {o.label}
          </label>
        );
      })}
    </fieldset>
  );
}

/** Natija holati: buzilgan — aksent, himoyalangan — neytral. */
export function Status({ broken, children }: { broken: boolean; children: ReactNode }) {
  const Icon = broken ? ShieldAlert : ShieldCheck;
  return (
    <span aria-live="polite" className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-medium ${broken ? "text-accent" : "text-muted"}`}>
      <Icon className="size-4" strokeWidth={1.5} aria-hidden />
      {children}
    </span>
  );
}

export function Progress({ value, broken, label }: { value: number; broken: boolean; label: string }) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span className={`font-mono tabular-nums ${broken ? "text-accent" : ""}`}>{value}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-subtle" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div
          className={`h-full origin-left rounded-full transition-transform duration-200 ease-out ${broken ? "bg-accent" : "bg-fg/40"}`}
          style={{ transform: `scaleX(${value / 100})` }}
        />
      </div>
    </div>
  );
}

export function Hex({ label, value, broken = false }: { label: string; value: string; broken?: boolean }) {
  const [copied, setCopied] = useState<boolean | null>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setCopied(false); // http yoki ruxsat yo'q
    }
    setTimeout(() => setCopied(null), 1600);
  }
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-xs text-muted">{label}</span>
        <button
          type="button"
          onClick={copy}
          disabled={!value}
          aria-label={`${label}: nusxa olish`}
          className="relative flex items-center gap-1 text-xs text-muted after:absolute after:-inset-3 hover:text-fg disabled:opacity-40"
        >
          {copied ? <Check className="size-3.5" strokeWidth={1.5} aria-hidden /> : <Copy className="size-3.5" strokeWidth={1.5} aria-hidden />}
          <span aria-live="polite">{copied === null ? "Nusxa" : copied ? "Nusxalandi" : "Bo'lmadi"}</span>
        </button>
      </div>
      <pre
        className={`max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-md border px-3 py-2.5 font-mono text-xs leading-5 ${
          broken ? "border-accent/35 bg-accent/5 text-accent" : "border-line bg-bg text-fg/90"
        }`}
      >
        {value || "—"}
      </pre>
    </div>
  );
}

export function CardHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <h3 className="text-base font-semibold text-fg">{title}</h3>
      {children}
    </div>
  );
}
