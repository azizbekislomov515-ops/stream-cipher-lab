import { useState } from "react";
import { collisionProbability } from "@/lib/attacks";
import { Card } from "@/components/ui";

const fmt = (p: number) => (p >= 0.001 ? `${(p * 100).toFixed(p > 0.1 ? 1 : 3)}%` : p === 0 ? "≈ 0" : p.toExponential(2));
const ROWS = [
  { bits: 64, name: "Salsa20 / asl ChaCha20" },
  { bits: 96, name: "ChaCha20 (RFC 8439)" },
  { bits: 192, name: "XSalsa20 / XChaCha20" },
];

export function Birthday() {
  const [exp, setExp] = useState(32);
  return (
    <Card title="Tasodifiy nonce'lar to'qnashuvi: P ≈ 1 − e^(−n²/2^(b+1))">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:items-center">
        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-sm text-muted">Bitta kalit bilan shifrlangan xabarlar soni</span>
            <span className="font-mono text-2xl text-white">2<sup>{exp}</sup></span>
          </div>
          <input type="range" min={10} max={80} value={exp} onChange={(e) => setExp(Number(e.target.value))} aria-label="Xabarlar soni (2 ning darajasi)" />
          <p className="mt-3 text-xs leading-5 text-muted">
            ≈ {(2 ** exp).toLocaleString("en-US", { maximumFractionDigits: 0 })} ta xabar. Masalan, kuniga 10⁹ ta paket yuboradigan VPN
            serveri bir yilda taxminan 2⁵⁸ paket shifrlaydi.
          </p>
        </div>
        <div className="space-y-3">
          {ROWS.map(({ bits, name }) => {
            const p = collisionProbability(2 ** exp, bits);
            return (
              <div key={bits}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-text/80">{name} · <span className="font-mono text-muted">{bits} bit</span></span>
                  <span className={`font-mono ${p > 1e-6 ? "text-danger" : "text-accent"}`}>{fmt(p)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-ink">
                  <div className={`h-full ${p > 1e-6 ? "bg-danger" : "bg-accent"}`} style={{ width: `${Math.max(p * 100, p > 0 ? 0.5 : 0)}%` }} />
                </div>
              </div>
            );
          })}
          <p className="pt-2 text-xs leading-5 text-muted">
            Xulosa: 64 va 96 bitli nonce&apos;ni tasodifiy tanlash xavfli. Ular hisoblagich sifatida ishlatilishi kerak. Tasodifiy nonce uchun
            192 bitli X-variantlar xavfsiz.
          </p>
        </div>
      </div>
    </Card>
  );
}
