import { useState } from "react";
import { collisionProbability } from "@/lib/attacks";
import { Card } from "@/components/ui";

const fmt = (p: number) => (p >= 0.001 ? `${(p * 100).toFixed(p > 0.1 ? 1 : 3)}%` : p === 0 ? "≈ 0" : p.toExponential(2));
const ROWS = [
  { bits: 64, name: "Salsa20 / asl ChaCha20" },
  { bits: 96, name: "ChaCha20, RFC 8439" },
  { bits: 192, name: "XSalsa20 / XChaCha20" },
];
const RISK = 1e-6;

export function Birthday() {
  const [exp, setExp] = useState(32);
  return (
    <Card>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <p className="text-xs text-muted">Bitta kalit bilan shifrlangan xabarlar</p>
          <p className="mt-2 font-display text-4xl text-fg" aria-live="polite">2<sup className="text-xl">{exp}</sup></p>
          <input type="range" min={10} max={80} value={exp} onChange={(e) => setExp(Number(e.target.value))}
            aria-label="Xabarlar soni, 2 ning darajasi" aria-valuetext={`2 ning ${exp}-darajasi`} className="mt-4" />
          <p className="mt-3 text-xs leading-relaxed text-muted">
            ≈ {(2 ** exp).toLocaleString("en-US", { maximumFractionDigits: 0 })} ta xabar. Kuniga 10⁹ paket yuboradigan VPN serveri bir yilda
            taxminan 2⁵⁸ paket shifrlaydi.
          </p>
        </div>
        <div>
          <p className="font-mono text-xs text-muted">P ≈ 1 − e^(−n² / 2^(b+1))</p>
          <ul className="mt-5 space-y-5">
            {ROWS.map(({ bits, name }) => {
              const p = collisionProbability(2 ** exp, bits);
              const risky = p > RISK;
              return (
                <li key={bits}>
                  <div className="mb-2 flex justify-between gap-4 text-xs">
                    <span className="text-fg">{name} <span className="font-mono text-muted">· {bits} bit</span></span>
                    <span className={`font-mono tabular-nums ${risky ? "text-accent" : "text-muted"}`}>{fmt(p)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-subtle">
                    <div className={`h-full origin-left rounded-full transition-transform duration-200 ease-out ${risky ? "bg-accent" : "bg-fg/30"}`}
                      style={{ transform: `scaleX(${Math.max(p, p > 0 ? 0.006 : 0)})` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-6 text-base leading-[1.6] text-muted">
            64 va 96 bitli nonce&apos;ni tasodifiy tanlash xavfli, ular hisoblagich sifatida ishlatilishi kerak. Tasodifiy nonce uchun 192 bitli
            X-variantlar xavfsiz.
          </p>
        </div>
      </div>
    </Card>
  );
}
