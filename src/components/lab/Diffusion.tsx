import { useCallback, useEffect, useState } from "react";
import { diffusionCurve } from "@/lib/ciphers";
import { Button, Card } from "@/components/ui";

const W = 640, H = 260, PAD = { l: 44, r: 16, t: 16, b: 32 };
const x = (r: number) => PAD.l + (r / 20) * (W - PAD.l - PAD.r);
const y = (v: number) => H - PAD.b - (v / 0.6) * (H - PAD.t - PAD.b);
const path = (d: number[]) => d.map((v, r) => `${r ? "L" : "M"}${x(r).toFixed(1)},${y(v).toFixed(1)}`).join(" ");

export function Diffusion() {
  const [data, setData] = useState<{ salsa20: number[]; chacha20: number[] } | null>(null);
  const measure = useCallback(() => setData({ salsa20: diffusionCurve("salsa20", 20, 128), chacha20: diffusionCurve("chacha20", 20, 128) }), []);
  // Tasodifiy kalitlar — faqat brauzerda (SSR bilan nomuvofiqlik bo'lmasligi uchun)
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(measure, [measure]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <Card title="Ko'chki effekti: kalitning 1 biti o'zgarganda holatdagi farqli bitlar ulushi">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Raundlar bo'yicha diffuziya grafigi">
          {[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="currentColor" className={v === 0.5 ? "text-accent/40" : "text-line"} strokeDasharray={v === 0.5 ? "4 4" : undefined} />
              <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end" className="fill-muted font-mono text-[10px]">{v * 100}%</text>
            </g>
          ))}
          {[0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20].map((r) => (
            <text key={r} x={x(r)} y={H - 10} textAnchor="middle" className="fill-muted font-mono text-[10px]">{r}</text>
          ))}
          {data && (
            <>
              <path d={path(data.salsa20)} fill="none" stroke="var(--color-role-c)" strokeWidth={2} />
              <path d={path(data.chacha20)} fill="none" stroke="var(--color-accent)" strokeWidth={2} />
              {data.chacha20.map((v, r) => <circle key={`c${r}`} cx={x(r)} cy={y(v)} r={2.5} fill="var(--color-accent)" />)}
              {data.salsa20.map((v, r) => <circle key={`s${r}`} cx={x(r)} cy={y(v)} r={2.5} fill="var(--color-role-c)" />)}
            </>
          )}
        </svg>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-accent" />ChaCha20</span>
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-role-c" />Salsa20</span>
          <span className="flex items-center gap-1.5"><span className="h-0 w-4 border-t border-dashed border-accent/60" />ideal 50%</span>
          <span className="ml-auto">X — raund · 128 ta tasodifiy kalit bo&apos;yicha o&apos;rtacha</span>
        </div>
      </Card>
      <Card title="Natijalar">
        <table className="w-full font-mono text-xs">
          <thead className="text-muted"><tr><th className="pb-2 text-left">Raund</th><th className="pb-2 text-right">Salsa20</th><th className="pb-2 text-right">ChaCha20</th></tr></thead>
          <tbody>
            {[1, 2, 3, 4, 5, 8, 20].map((r) => (
              <tr key={r} className="border-t border-line">
                <td className="py-1.5">{r}</td>
                <td className="py-1.5 text-right">{data ? (data.salsa20[r] * 100).toFixed(1) + "%" : "…"}</td>
                <td className="py-1.5 text-right text-accent">{data ? (data.chacha20[r] * 100).toFixed(1) + "%" : "…"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-xs leading-5 text-muted">
          Dastlabki raundlarda farq faqat bir nechta so&apos;zda bo&apos;ladi. Qisqartirilgan raundli versiyalarga (Salsa20/8, ChaCha7) qarshi
          differensial hujumlar aynan shu to&apos;liq bo&apos;lmagan diffuziyadan foydalanadi. 20 raund katta xavfsizlik zaxirasini beradi.
        </p>
        <Button variant="ghost" className="mt-4 w-full" onClick={measure}>Qayta o&apos;lchash</Button>
      </Card>
    </div>
  );
}
