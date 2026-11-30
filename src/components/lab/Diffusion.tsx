import { useCallback, useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { diffusionCurve } from "@/lib/ciphers";
import { Button, Card } from "@/components/ui";

const W = 640, H = 260, PAD = { l: 40, r: 12, t: 12, b: 28 };
const x = (r: number) => PAD.l + (r / 20) * (W - PAD.l - PAD.r);
const y = (v: number) => H - PAD.b - (v / 0.6) * (H - PAD.t - PAD.b);
const path = (d: number[]) => d.map((v, r) => `${r ? "L" : "M"}${x(r).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

export function Diffusion() {
  const [data, setData] = useState<{ salsa20: number[]; chacha20: number[] } | null>(null);
  const measure = useCallback(() => setData({ salsa20: diffusionCurve("salsa20", 20, 128), chacha20: diffusionCurve("chacha20", 20, 128) }), []);
  // Tasodifiy kalitlar — faqat brauzerda (SSR bilan nomuvofiqlik bo'lmasligi uchun)
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(measure, [measure]);

  return (
    <div className="space-y-5">
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-fg">Kalitning 1 biti o&apos;zgarganda farqli bitlar ulushi</h3>
          <ul className="flex gap-5 text-xs text-muted">
            <li className="flex items-center gap-2"><span className="h-0.5 w-5 bg-accent" aria-hidden />ChaCha20</li>
            <li className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-fg/50" aria-hidden />Salsa20</li>
          </ul>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img"
          aria-label={data ? `Diffuziya: 2-raundda ChaCha20 ${pct(data.chacha20[2])}, Salsa20 ${pct(data.salsa20[2])}; 20-raundda ikkalasi ham taxminan 50%` : "Diffuziya grafigi yuklanmoqda"}>
          {[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray={v === 0.5 ? "3 4" : undefined} />
              <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end" fill="var(--muted)" className="font-mono text-[10px]">{v * 100}%</text>
            </g>
          ))}
          {[0, 4, 8, 12, 16, 20].map((r) => (
            <text key={r} x={x(r)} y={H - 8} textAnchor="middle" fill="var(--muted)" className="font-mono text-[10px]">{r}</text>
          ))}
          {data && (
            <>
              <path d={path(data.salsa20)} fill="none" stroke="var(--fg)" strokeOpacity={0.5} strokeWidth={1.5} strokeDasharray="5 4" />
              <path d={path(data.chacha20)} fill="none" stroke="var(--accent)" strokeWidth={2} />
            </>
          )}
        </svg>
        <p className="mt-2 text-right text-xs text-muted">raund · 128 ta tasodifiy kalit bo&apos;yicha o&apos;rtacha</p>
      </Card>

      <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-start">
        <table className="w-full font-mono text-xs">
          <caption className="sr-only">Raundlar bo&apos;yicha farqli bitlar ulushi</caption>
          <thead className="text-muted">
            <tr className="border-b border-line-strong">
              <th scope="col" className="py-2 text-left font-normal">Raund</th>
              {[1, 2, 3, 4, 8, 20].map((r) => <th key={r} scope="col" className="py-2 text-right font-normal">{r}</th>)}
            </tr>
          </thead>
          <tbody>
            {(["chacha20", "salsa20"] as const).map((c) => (
              <tr key={c} className="border-b border-line">
                <th scope="row" className="py-2 text-left font-normal text-muted">{c === "chacha20" ? "ChaCha20" : "Salsa20"}</th>
                {[1, 2, 3, 4, 8, 20].map((r) => (
                  <td key={r} className={`py-2 text-right tabular-nums ${c === "chacha20" ? "text-fg" : "text-fg/70"}`}>{data ? pct(data[c][r]) : "…"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <Button variant="secondary" onClick={measure}>
          <RotateCcw className="size-4" strokeWidth={1.5} aria-hidden /> Qayta o&apos;lchash
        </Button>
      </div>
      <p className="max-w-2xl text-base leading-[1.6] text-muted">
        Dastlabki raundlarda farq bir nechta so&apos;zda qoladi. Qisqartirilgan versiyalarga (Salsa20/8, ChaCha7) qarshi differensial hujumlar aynan
        shu to&apos;liq bo&apos;lmagan diffuziyadan foydalanadi.
      </p>
    </div>
  );
}
