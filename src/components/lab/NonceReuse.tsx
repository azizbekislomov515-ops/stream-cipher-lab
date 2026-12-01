import { useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { NONCE_BYTES, randomBytes, toHex, utf8, xorStream, type CipherName } from "@/lib/ciphers";
import { cribDrag, recoverWithKnownPlaintext, xor } from "@/lib/attacks";
import { Button, Card, Field, showText, spaced } from "@/components/ui";
import { CardHead, Hex, Progress, Segmented, Status } from "./controls";

type Keys = { key: Uint8Array; n1: Uint8Array; n2: Uint8Array };

export function NonceReuse({ cipher }: { cipher: CipherName }) {
  const [p1, setP1] = useState("Hisobot: server paroli yangilandi, kirish soat 09:00 dan ruxsat etiladi.");
  const [p2, setP2] = useState("Maxfiy: ertangi nazorat ishi savollari ilovadagi faylda berilgan, tarqatmang!");
  const [reuse, setReuse] = useState(true);
  const [crib, setCrib] = useState(" savol");
  const [k, setK] = useState<Keys | null>(null);

  const regen = () => setK({ key: randomBytes(32), n1: randomBytes(NONCE_BYTES[cipher]), n2: randomBytes(NONCE_BYTES[cipher]) });
  // Tasodifiy kalit — faqat brauzerda
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(regen, [cipher]);

  const r = useMemo(() => {
    // Algoritm almashgan render: eski nonce uzunligi mos emas, effekt yangisini yaratguncha kutamiz
    if (!k || k.n1.length !== NONCE_BYTES[cipher]) return null;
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

  const broken = !!r && r.pct > 50;

  return (
    <div className="space-y-5">
      <Card>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="P1 — ma'lum xabar"><textarea rows={3} value={p1} onChange={(e) => setP1(e.target.value)} /></Field>
          <Field label="P2 — maxfiy xabar"><textarea rows={3} value={p2} onChange={(e) => setP2(e.target.value)} /></Field>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Segmented name="nonce-mode" label="Nonce rejimi" value={reuse ? "same" : "diff"} onChange={(v) => setReuse(v === "same")}
            options={[{ value: "same", label: "Bir xil nonce" }, { value: "diff", label: "Har xil nonce" }]} />
          <Button variant="secondary" onClick={regen}>
            <RefreshCw className="size-4" strokeWidth={1.5} aria-hidden /> Yangi kalit
          </Button>
        </div>
        {k && (
          <p className="mt-4 break-all font-mono text-xs text-muted">
            K = {toHex(k.key).slice(0, 16)}… · N₁ = {toHex(k.n1)}{!reuse && ` · N₂ = ${toHex(k.n2)}`}
          </p>
        )}
      </Card>

      {r && (
        <>
          <div className="grid items-start gap-5 xl:grid-cols-2">
            <Card>
              <CardHead title="1. Shifrmatnlarni ushlab olish">
                <Status broken={r.same}>{r.same ? "Kalit oqimi yo'qoldi" : "Oqimlar mustaqil"}</Status>
              </CardHead>
              <div className="space-y-4">
                <Hex label="C1" value={spaced(toHex(r.c1))} />
                <Hex label="C2" value={spaced(toHex(r.c2))} />
                <Hex label="C1 ⊕ C2" value={spaced(toHex(r.x))} broken={r.same} />
                <Hex label="P1 ⊕ P2, taqqoslash uchun" value={spaced(toHex(r.pxor))} />
                <p className="text-xs leading-relaxed text-muted">
                  {r.same
                    ? "C1 ⊕ C2 = P1 ⊕ P2: kalit oqimi XOR da yo'qoldi va shifrlash himoyasi qolmadi."
                    : "C1 ⊕ C2 ≠ P1 ⊕ P2: kalit oqimlari har xil, XOR hech narsa bermaydi."}
                </p>
              </div>
            </Card>
            <Card>
              <CardHead title="2. Ma'lum ochiq matn hujumi">
                <Status broken={broken}>{broken ? "Hujum muvaffaqiyatli" : "Himoyalangan"}</Status>
              </CardHead>
              <div className="space-y-5">
                <p className="rounded-md bg-subtle px-3 py-2.5 font-mono text-xs text-fg">P2 = C2 ⊕ (C1 ⊕ P1)</p>
                <Hex label="Tiklangan P2" value={showText(r.rec)} broken={broken} />
                <Progress value={r.pct} broken={broken} label="To'g'ri tiklangan baytlar" />
                <p className="text-xs leading-relaxed text-muted">
                  Kalit ham, algoritm ham buzilmadi: faqat bitta qoida — nonce takrorlanmasligi — buzildi. P2 ning P1 dan uzun qismi tiklanmaydi,
                  chunki kalit oqimining o&apos;sha bo&apos;lagi hujumchiga noma&apos;lum.
                </p>
              </div>
            </Card>
          </div>

          <Card>
            <CardHead title="3. Crib-dragging: P1 ham noma'lum bo'lsa" />
            <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
              <div className="space-y-3">
                <Field label="Taxminiy so'z (crib)">
                  <input className="font-mono" value={crib} onChange={(e) => setCrib(e.target.value)} />
                </Field>
                <p className="text-xs leading-relaxed text-muted">
                  Crib <span className="font-mono text-fg">C1 ⊕ C2</span> ning har bir pozitsiyasi bilan XOR qilinadi. U P2 da shu joyda bo&apos;lsa,
                  natija P1 ning o&apos;qiladigan bo&apos;lagi bo&apos;ladi. «parol», «soat », «berilgan» so&apos;zlarini sinab ko&apos;ring.
                </p>
              </div>
              {r.hits.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full font-mono text-xs">
                    <caption className="sr-only">Eng o&apos;qiluvchan 8 ta pozitsiya</caption>
                    <thead className="text-muted">
                      <tr className="border-b border-line-strong">
                        <th scope="col" className="py-2 pr-4 text-left font-normal">Poz.</th>
                        <th scope="col" className="py-2 pr-4 text-left font-normal">P1 bo&apos;lagi</th>
                        <th scope="col" className="py-2 text-left font-normal">Ball</th>
                      </tr>
                    </thead>
                    <tbody>
                      {r.hits.map((h, i) => (
                        <tr key={h.pos} className="border-b border-line">
                          <td className="py-2 pr-4 tabular-nums text-muted">{h.pos}</td>
                          <td className={`whitespace-pre py-2 pr-4 ${i === 0 ? "text-accent" : "text-fg"}`}>«{showText(Uint8Array.from(h.text, (ch) => ch.charCodeAt(0)))}»</td>
                          <td className="w-32 py-2">
                            <div className="h-1 rounded-full bg-subtle">
                              <div className={`h-full origin-left rounded-full ${i === 0 ? "bg-accent" : "bg-fg/30"}`} style={{ transform: `scaleX(${h.score})` }} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="self-start rounded-md bg-subtle p-4 text-xs text-muted">Taxminiy so&apos;z kiriting: natijalar shu yerda ballar bo&apos;yicha saralanadi.</p>
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
