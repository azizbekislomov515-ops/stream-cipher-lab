import { useEffect, useMemo, useState } from "react";
import { NONCE_BYTES, fromUtf8, randomBytes, toHex, utf8, xorStream, type CipherName } from "@/lib/ciphers";
import { bitFlip } from "@/lib/attacks";
import { Card, Field, spaced } from "@/components/ui";
import { CardHead, Hex, Pill } from "./controls";

export function BitFlip({ cipher }: { cipher: CipherName }) {
  const [msg, setMsg] = useState("TO'LOV: 0100 USD -> ALI. Tasdiq kodi 7731");
  const [known, setKnown] = useState("0100 USD -> ALI");
  const [target, setTarget] = useState("9900 USD -> EVE");
  const [k, setK] = useState<{ key: Uint8Array; nonce: Uint8Array } | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setK({ key: randomBytes(32), nonce: randomBytes(NONCE_BYTES[cipher]) }), [cipher]);

  const r = useMemo(() => {
    if (!k) return null;
    const c = xorStream(cipher, k.key, k.nonce, utf8(msg));
    const pos = utf8(msg).length - utf8(msg.slice(msg.indexOf(known))).length;
    try {
      if (msg.indexOf(known) < 0) throw new Error("Ma'lum bo'lak xabar ichida topilmadi");
      const forged = bitFlip(c, pos, utf8(known), utf8(target));
      return { c, forged, pos, len: utf8(known).length, out: fromUtf8(xorStream(cipher, k.key, k.nonce, forged)) };
    } catch (e) {
      return { c, error: (e as Error).message };
    }
  }, [k, cipher, msg, known, target]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Hujumchi kalitni bilmaydi, faqat xabar formatini biladi">
        <div className="space-y-4">
          <Field label="Yuboruvchining xabari (shifrlanadi)"><input value={msg} onChange={(e) => setMsg(e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Ma'lum bo'lak"><input value={known} onChange={(e) => setKnown(e.target.value)} /></Field>
            <Field label="Almashtiriladigan bo'lak" hint={`${utf8(target).length}/${utf8(known).length} bayt`}>
              <input value={target} onChange={(e) => setTarget(e.target.value)} />
            </Field>
          </div>
          <Hex label="Ushlab olingan shifrmatn C" value={r ? spaced(toHex(r.c)) : ""} />
          <Hex label="Soxtalashtirilgan C′ = C ⊕ (ma'lum ⊕ maqsad)" value={r && "forged" in r && r.forged ? spaced(toHex(r.forged)) : ""} tone="bad" />
        </div>
      </Card>
      <Card>
        <CardHead title="Qabul qiluvchi deshifrlaydi">
          {r && "out" in r && <Pill tone="danger">Soxta xabar qabul qilindi</Pill>}
        </CardHead>
        {r && "error" in r ? (
          <p className="rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">{r.error}</p>
        ) : r && "out" in r ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-danger/40 bg-danger/5 p-4 font-mono text-sm">
              {[...r.out].map((ch, i) => {
                const b = utf8(r.out.slice(0, i)).length;
                return <span key={i} className={b >= r.pos && b < r.pos + r.len ? "rounded-sm bg-danger/25 text-white" : "text-text/80"}>{ch}</span>;
              })}
            </div>
            <p className="text-sm leading-6 text-text/80">
              Qabul qiluvchi xabarni muvaffaqiyatli deshifrladi va o&apos;zgartirilganini sezmadi. Oqimli shifr <strong className="text-white">yaxlitlikni
              ta&apos;minlamaydi</strong>: shifrmatndagi har bir bit ochiq matnning aynan o&apos;sha bitini boshqaradi.
            </p>
            <div className="rounded-lg border border-accent/30 bg-accent/5 p-4 text-sm leading-6">
              <strong className="text-accent">Himoya:</strong> ChaCha20-Poly1305 (RFC 8439) AEAD. Poly1305 teg C′ uchun mos kelmaydi va qabul qiluvchi
              xabarni deshifrlashdan oldin rad etadi.
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
