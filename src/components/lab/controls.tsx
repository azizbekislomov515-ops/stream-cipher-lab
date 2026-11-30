import { useState, type ReactNode } from "react";

type Tone = "accent" | "danger";
const TONE: Record<Tone, { on: string; text: string; bar: string; pill: string }> = {
  accent: { on: "bg-accent text-ink", text: "text-accent", bar: "bg-accent", pill: "border-accent/40 bg-accent/10 text-accent" },
  danger: { on: "bg-danger text-ink", text: "text-danger", bar: "bg-danger", pill: "border-danger/40 bg-danger/10 text-danger" },
};

/** Native radio'lar: strelka tugmalari, Tab va ekran o'quvchilar bepul ishlaydi. */
export function Segmented<T extends string>({
  name, label, value, onChange, options, tone = "accent", full = false,
}: {
  name: string; label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; tone?: Tone; full?: boolean;
}) {
  return (
    <fieldset className={`${full ? "flex w-full md:inline-flex md:w-auto" : "inline-flex"} gap-1 rounded-[10px] border border-line bg-panel p-1`}>
      <legend className="sr-only">{label}</legend>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <label
            key={o.value}
            className={`${full ? "flex-1 text-center" : ""} cursor-pointer select-none rounded-md px-3.5 py-1.5 font-mono text-[13px] font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/70 ${
              on ? TONE[tone].on : "text-muted hover:text-white"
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

export function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span aria-live="polite" className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold ${TONE[tone].pill}`}>
      <span className={`size-1.5 rounded-full ${TONE[tone].bar}`} aria-hidden />
      {children}
    </span>
  );
}

export function Progress({ value, tone, label }: { value: number; tone: Tone; label: string }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs text-muted">
        <span>{label}</span>
        <span className={`font-mono ${TONE[tone].text}`}>{value}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-ink" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full transition-all duration-500 ${TONE[tone].bar}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function Hex({ label, value, tone = "default" }: { label: string; value: string; tone?: "default" | "good" | "bad" }) {
  const [copied, setCopied] = useState<boolean | null>(null);
  const color = tone === "good" ? "text-accent" : tone === "bad" ? "text-danger" : "text-text/90";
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
          className="rounded-md border border-line px-2 py-0.5 text-[11px] font-medium text-muted transition hover:border-accent/50 hover:text-white disabled:opacity-40"
        >
          <span aria-live="polite">{copied === null ? "⧉ Nusxa" : copied ? "✓ Nusxalandi" : "✗ Bo'lmadi"}</span>
        </button>
      </div>
      <pre className={`max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-line bg-ink px-3 py-2.5 font-mono text-xs leading-5 ${color}`}>
        {value || "—"}
      </pre>
    </div>
  );
}

export function CardHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      {children}
    </div>
  );
}
