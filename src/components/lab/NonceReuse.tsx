import { useEffect, useMemo, useState } from "react";
import { NONCE_BYTES, randomBytes, toHex, utf8, xorStream, type CipherName } from "@/lib/ciphers";
import { cribDrag, recoverWithKnownPlaintext, xor } from "@/lib/attacks";
import { Button, Card, Field, showText, spaced } from "@/components/ui";
import { CardHead, Hex, Pill, Progress, Segmented } from "./controls";

type Keys = { key: Uint8Array; n1: Uint8Array; n2: Uint8Array };

export function NonceReuse({ cipher }: { cipher: CipherName }) {
  const [p1, setP1] = useState("Hisobot: server paroli yangilandi, kirish soat 09:00 dan ruxsat etiladi.");
  const [p2, setP2] = useState("Maxfiy: ertangi nazorat ishi savollari ilovadagi faylda berilgan, tarqatmang!");
  const [reuse, setReuse] = useState(true);
  const [crib, setCrib] = useState(" savol");
  const [k, setK] = useState<Keys | null>(null);

  const regen = () => setK({ key: randomBytes(32), n1: randomBytes(NONCE_BYTES[cipher]), n2: randomBytes(NONCE_BYTES[cipher]) });
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(regen, [cipher]);

  const r = useMemo(() => {
    if (!k) return null;
    const P1 = utf8(p1), P2 = utf8(p2);
    const c1 = xorStream(cipher, k.key, k.n1, P1);
    const c2 = xorStream(cipher, k.key, reuse ? k.n1 : k.n2, P2);
    const x = xor(c1, c2);
    const rec = recoverWithKnownPlaintext(c1, P1, c2);
    const ok = rec.filter((b, i) => b === P2[i]).length;
    return {
      c1, c2, x, pxor: xor(P1, P2), rec,
      pct: Math.round((ok / Math.max(1, P2.length)) * 100),
      same: toHex(x) === toHex(xor(P1, P2)),
      hits: crib ? cribDrag(x, utf8(crib)).slice(0, 8) : [],
    };
  }, [k, p1, p2, reuse, cipher, crib]);

  return (
    <div className="space-y-5">
      <Card>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="P1 — ma'lum xabar (masalan, ochiq e'lon)"><textarea rows={3} value={p1} onChange={(e) => setP1(e.target.value)} /></Field>
          <Field label="P2 — maxfiy xabar (hujumchi bilmaydi)"><textarea rows={3} value={p2} onChange={(e) => setP2(e.target.value)} /></Field>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Segmented name="nonce-mode" label="Nonce rejimi" tone={reuse ? "danger" : "accent"} value={reuse ? "same" : "diff"}
            onChange={(v) => setReuse(v === "same")}
            options={[{ value: "same", label: "Bir xil nonce (xato)" }, { value: "diff", label: "Har xil nonce (to'g'ri)" }]} />
          <Button variant="ghost" onClick={regen}>Yangi kalit va nonce</Button>
          {k && <span className="font-mono text-xs text-muted">K = {toHex(k.key).slice(0, 16)}… · N₁ = {toHex(k.n1)}{!reuse && ` · N₂ = ${toHex(k.n2)}`}</span>}
        </div>
      </Card>

      {r && (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHead title="1-qadam · Hujumchi faqat shifrmatnlarni ushlab oladi">
                {r.same ? <Pill tone="danger">Kalit oqimi yo&apos;qoldi</Pill> : <Pill tone="accent">Oqimlar mustaqil</Pill>}
              </CardHead>
              <div className="space-y-3">
                <Hex label="C1" value={spaced(toHex(r.c1))} />
                <Hex label="C2" value={spaced(toHex(r.c2))} />
                <Hex label="C1 ⊕ C2" value={spaced(toHex(r.x))} tone={r.same ? "bad" : "default"} />
                <Hex label="P1 ⊕ P2 (taqqoslash uchun)" value={spaced(toHex(r.pxor))} />
                <p className="text-xs leading-5 text-muted">
                  {r.same
                    ? "C1 ⊕ C2 = P1 ⊕ P2: kalit oqimi XOR da yo'qoldi, shifrlash himoyasi qolmadi."
                    : "C1 ⊕ C2 ≠ P1 ⊕ P2: kalit oqimlari har xil, XOR hech narsa bermaydi."}
                </p>
              </div>
            </Card>
            <Card>
              <CardHead title="2-qadam · Ma'lum ochiq matn hujumi">
                {r.pct > 50 ? <Pill tone="danger">Hujum muvaffaqiyatli</Pill> : <Pill tone="accent">Himoyalangan</Pill>}
              </CardHead>
              <div className="space-y-4">
                <p className="rounded-lg border border-line bg-ink px-3 py-2.5 font-mono text-sm text-accent">P2 = C2 ⊕ (C1 ⊕ P1)</p>
                <Hex label="Tiklangan P2" value={showText(r.rec)} tone={r.pct > 50 ? "bad" : "default"} />
                <Progress value={r.pct} tone={r.pct > 50 ? "danger" : "accent"} label="To'g'ri tiklangan baytlar" />
                <p className="text-xs leading-5 text-muted">
                  Kalit ham, shifr algoritmi ham buzilmadi: faqat bitta qoida (nonce takrorlanmasligi) buzildi. P2 ning P1 dan uzun qismi
                  tiklanmaydi, chunki kalit oqimining o&apos;sha bo&apos;lagi hujumchiga noma&apos;lum.
                </p>
              </div>
            </Card>
          </div>

          <Card title="3-qadam · Crib-dragging: P1 ham noma'lum bo'lsa">
            <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
              <div className="space-y-3">
                <Field label="Taxminiy so'z (crib)" hint="P2 da bo'lishi mumkin">
                  <input value={crib} onChange={(e) => setCrib(e.target.value)} />
                </Field>
                <p className="text-xs leading-5 text-muted">
                  Crib <code className="font-mono text-accent">C1⊕C2</code> ning har bir pozitsiyasi bilan XOR qilinadi. Agar u P2 da shu joyda
                  bo&apos;lsa, natija P1 ning o&apos;qiladigan bo&apos;lagi bo&apos;ladi. Masalan, &quot; savol&quot;, &quot;parol&quot;, &quot;soat &quot; so&apos;zlarini sinab ko&apos;ring.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full font-mono text-xs">
                  <thead className="text-muted"><tr><th className="pb-2 text-left">Poz.</th><th className="pb-2 text-left">P1 bo&apos;lagi (taxmin)</th><th className="pb-2 text-left">O&apos;qiluvchanlik</th></tr></thead>
                  <tbody>
                    {r.hits.map((h, i) => (
                      <tr key={h.pos} className="border-t border-line">
                        <td className="py-1.5 pr-3 text-muted">{h.pos}</td>
                        <td className={`py-1.5 pr-3 whitespace-pre ${i === 0 ? "text-accent" : ""}`}>&quot;{showText(Uint8Array.from(h.text, (ch) => ch.charCodeAt(0)))}&quot;</td>
                        <td className="w-40 py-1.5">
                          <div className="h-1.5 rounded-full bg-ink"><div className={`h-full rounded-full ${i === 0 ? "bg-accent" : "bg-muted/50"}`} style={{ width: `${h.score * 100}%` }} /></div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
