import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ROLES, word, type CipherName, type Role } from "@/lib/ciphers";

// ── Button ────────────────────────────────────────────────────────────────
type Variant = "primary" | "secondary" | "quiet";
const VARIANT: Record<Variant, string> = {
  primary: "rounded-md bg-accent px-4 text-on-accent hover:opacity-90",
  secondary: "rounded-md border border-line-strong bg-surface px-4 text-fg hover:border-fg/40",
  quiet: "text-fg underline decoration-line-strong underline-offset-[6px] hover:decoration-accent",
};

/** Havolalar uchun ham: <Link className={buttonClass("primary")}> */
export const buttonClass = (variant: Variant = "primary", extra = "") =>
  `inline-flex min-h-11 items-center justify-center gap-2 text-base font-medium transition-opacity duration-200 ease-out disabled:pointer-events-none disabled:opacity-50 ${VARIANT[variant]} ${extra}`;

export function Button({ variant = "primary", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" {...p} className={buttonClass(variant, className)} />;
}

// ── Card / Section / Field ────────────────────────────────────────────────
export function Card({ title, children, className = "" }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-line bg-surface p-5 sm:p-6 ${className}`}>
      {title && <h3 className="mb-5 text-base font-semibold text-fg">{title}</h3>}
      {children}
    </div>
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return <div className="font-mono text-xs uppercase tracking-[0.14em] text-accent">{children}</div>;
}

/** Maqola bo'limi: o'qish ustuni ichida. */
export function Section({ id, kicker, title, children }: { id: string; kicker: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="pt-20 first:pt-0" aria-labelledby={`${id}-h`}>
      <Kicker>{kicker}</Kicker>
      <h2 id={`${id}-h`} className="mt-3 font-display text-3xl tracking-[-0.01em] text-fg">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-baseline justify-between gap-3 text-xs">
        <span className="font-medium text-fg">{label}</span>
        {hint && <span className="font-mono text-muted">{hint}</span>}
      </span>
      {children}
      {error && <span role="alert" className="mt-2 block text-xs text-accent">{error}</span>}
    </label>
  );
}

// ── State matrix ──────────────────────────────────────────────────────────
// Bitta aksent bilan rol kodlash: kalit — to'ldirilgan, nonce — punktir, hisoblagich — to'liq chegara, konstanta — neytral.
export const ROLE_META: Record<Role, { name: string; short: string; cls: string }> = {
  c: { name: "Konstanta", short: "konst", cls: "border-transparent bg-subtle text-muted" },
  k: { name: "Kalit", short: "kalit", cls: "border-accent/30 bg-accent/10 text-accent" },
  n: { name: "Nonce", short: "nonce", cls: "border-dashed border-fg/45 bg-surface text-fg" },
  p: { name: "Hisoblagich", short: "hisob", cls: "border-fg/70 bg-surface text-fg" },
};

export function RoleLegend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted" aria-label="Rollar">
      {(Object.keys(ROLE_META) as Role[]).map((r) => (
        <li key={r} className="flex items-center gap-2">
          <span className={`size-3 rounded-[3px] border ${ROLE_META[r].cls}`} aria-hidden />
          {ROLE_META[r].name}
        </li>
      ))}
    </ul>
  );
}

/** 8 belgili hex so'z katakka har doim sig'sin: shrift matritsa kengligidan (container query) hisoblanadi.
 *  Katak kontenti ≈ W/4 − 10.5px, 8 mono belgi ≈ 5.2em (zaxira bilan) → 4.8cqi − 2px, 9–13px oralig'ida. */
export const MATRIX_TEXT = "font-mono text-[clamp(9px,calc(4.8cqi-2px),13px)] leading-none";

/** 4×4 holat matritsasi. state berilmasa — rollar sxemasi; changed — oldingi holatdan farq qilgan so'zlar. */
export function StateMatrix({ cipher, state, changed }: { cipher: CipherName; state?: Uint32Array; changed?: boolean[] }) {
  return (
    <div className="@container">
    <div className={`grid grid-cols-4 gap-1.5 ${MATRIX_TEXT}`} role="list" aria-label={`${cipher} holat matritsasi`}>
      {ROLES[cipher].map((role, i) => (
        <div
          key={i}
          role="listitem"
          aria-label={`${i}-so'z, ${ROLE_META[role].name}${state ? `: ${word(state[i])}` : ""}`}
          className={`whitespace-nowrap rounded-md border px-0.5 py-3 text-center tabular-nums ${
            state && changed ? (changed[i] ? "border-accent bg-surface text-fg" : "border-line bg-surface text-muted") : ROLE_META[role].cls
          }`}
        >
          {state ? word(state[i]) : ROLE_META[role].short}
        </div>
      ))}
    </div>
    </div>
  );
}

// ── helpers ───────────────────────────────────────────────────────────────
/** Hex ni baytlar bo'yicha bo'shliq bilan. */
export const spaced = (hex: string) => hex.replace(/(..)(?!$)/g, "$1 ");

/** Baytlarni o'qiladigan matn sifatida; chop etib bo'lmaydiganlar — «·». */
export const showText = (b: Uint8Array) => Array.from(b, (x) => (x >= 32 && x < 127 ? String.fromCharCode(x) : "·")).join("");
