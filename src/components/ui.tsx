import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ROLES, word, type CipherName, type Role } from "@/lib/ciphers";

export function Section({ id, kicker, title, children }: { id?: string; kicker: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 py-12">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{kicker}</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function Card({ title, children, className = "" }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-line bg-panel/80 p-5 ${className}`}>
      {title && <h3 className="mb-4 text-sm font-semibold text-white">{title}</h3>}
      {children}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-xs text-muted">
        <span className="font-medium text-text/80">{label}</span>
        {hint && <span className="font-mono">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export function Button({ children, variant = "primary", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" }) {
  const v =
    variant === "primary"
      ? "bg-accent text-ink hover:bg-accent/90 disabled:opacity-50"
      : "border border-line text-text hover:border-accent/50 hover:text-white";
  return (
    <button {...p} className={`rounded-md px-3 py-2 text-sm font-medium transition ${v} ${p.className ?? ""}`}>
      {children}
    </button>
  );
}

export const ROLE_META: Record<Role, { name: string; cls: string }> = {
  c: { name: "Konstanta", cls: "border-role-c/40 bg-role-c/10 text-role-c" },
  k: { name: "Kalit", cls: "border-role-k/40 bg-role-k/10 text-role-k" },
  n: { name: "Nonce", cls: "border-role-n/40 bg-role-n/10 text-role-n" },
  p: { name: "Hisoblagich", cls: "border-role-p/40 bg-role-p/10 text-role-p" },
};

export function RoleLegend() {
  return (
    <div className="flex flex-wrap gap-3 text-xs">
      {(Object.keys(ROLE_META) as Role[]).map((r) => (
        <span key={r} className="flex items-center gap-1.5 text-muted">
          <span className={`size-3 rounded-sm border ${ROLE_META[r].cls}`} />
          {ROLE_META[r].name}
        </span>
      ))}
    </div>
  );
}

/** 4×4 holat matritsasi. state berilmasa — faqat rollar sxemasi; changed — oldingi holatdan farq qilgan so'zlar. */
export function StateMatrix({ cipher, state, changed }: { cipher: CipherName; state?: Uint32Array; changed?: boolean[] }) {
  return (
    <div className="grid grid-cols-4 gap-1.5 font-mono text-[11px] sm:text-xs">
      {ROLES[cipher].map((role, i) => (
        <div
          key={i}
          className={`relative rounded-md border px-1.5 py-2 text-center transition ${
            state && changed ? (changed[i] ? "border-accent/60 bg-accent/10 text-white" : "border-line bg-ink text-muted") : ROLE_META[role].cls
          }`}
        >
          <span className="absolute left-1 top-0.5 text-[9px] opacity-50">{i}</span>
          {state ? word(state[i]) : ROLE_META[role].name}
        </div>
      ))}
    </div>
  );
}

/** Hex ni baytlar bo'yicha bo'shliq bilan. */
export const spaced = (hex: string) => hex.replace(/(..)(?!$)/g, "$1 ");

/** Baytlarni o'qiladigan matn sifatida; chop etib bo'lmaydiganlar — «·». */
export const showText = (b: Uint8Array) => Array.from(b, (x) => (x >= 32 && x < 127 ? String.fromCharCode(x) : "·")).join("");
