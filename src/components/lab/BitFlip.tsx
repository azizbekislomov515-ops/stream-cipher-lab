import { useEffect, useMemo, useState } from "react";
import { NONCE_BYTES, fromUtf8, randomBytes, toHex, utf8, xorStream, type CipherName } from "@/lib/ciphers";
import { bitFlip } from "@/lib/attacks";
import { Card, Field, spaced } from "@/components/ui";
import { CardHead, Hex, Status } from "./controls";

export function BitFlip({ cipher }: { cipher: CipherName }) {
  const [msg, setMsg] = useState("TO'LOV: 0100 USD -> ALI. Tasdiq kodi 7731");
  const [known, setKnown] = useState("0100 USD -> ALI");
  const [target, setTarget] = useState("9900 USD -> EVE");
  const [k, setK] = useState<{ key: Uint8Array; nonce: Uint8Array } | null>(null);
  // Tasodifiy kalit — faqat brauzerda
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setK({ key: randomBytes(32), nonce: randomBytes(NONCE_BYTES[cipher]) }), [cipher]);

  const r = useMemo(() => {
    if (!k || k.nonce.length !== NONCE_BYTES[cipher]) return null; // algoritm almashgan render
    const c = xorStream(cipher, k.key, k.nonce, utf8(msg));
    const at = msg.indexOf(known);
    if (!known || at < 0) return { c, error: "Ma'lum bo'lak xabar ichida topilmadi" };
    if (utf8(known).length !== utf8(target).length) return { c, error: "Almashtiriladigan bo'lak ma'lum bo'lak bilan bir xil uzunlikda bo'lishi kerak" };
    const pos = utf8(msg.slice(0, at)).length;
    const forged = bitFlip(c, pos, utf8(known), utf8(target));
    return { c, forged, pos, len: utf8(known).length, out: fromUtf8(xorStream(cipher, k.key, k.nonce, forged)) };
  }, [k, cipher, msg, known, target]);

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <Card title="Hujumchi: kalitni bilmaydi, formatni biladi">
        <div className="space-y-5">
          <Field label="Yuboruvchining xabari"><input value={msg} onChange={(e) => setMsg(e.target.value)} /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Ma'lum bo'lak"><input value={known} onChange={(e) => setKnown(e.target.value)} /></Field>
            <Field label="Yangi bo'lak" hint={`${utf8(target).length}/${utf8(known).length} bayt`} error={r && "error" in r ? r.error : undefined}>
              <input value={target} onChange={(e) => setTarget(e.target.value)} aria-invalid={!!(r && "error" in r)} />
            </Field>
          </div>
          <Hex label="Ushlab olingan shifrmatn C" value={r ? spaced(toHex(r.c)) : ""} />
          <Hex label="Soxta C′ = C ⊕ (ma'lum ⊕ yangi)" value={r && "forged" in r && r.forged ? spaced(toHex(r.forged)) : ""} broken />
        </div>
      </Card>
      <Card>
        <CardHead title="Qabul qiluvchi deshifrlaydi">
          {r && "out" in r && <Status broken>Soxta xabar qabul qilindi</Status>}
        </CardHead>
        {r && "out" in r && r.out !== undefined ? (
          <div className="space-y-5">
            <p className="rounded-md border border-line bg-bg p-4 font-mono text-base leading-relaxed">
              {[...r.out].map((ch, i) => {
                const b = utf8(r.out.slice(0, i)).length;
                const hit = b >= r.pos! && b < r.pos! + r.len!;
                return <span key={i} className={hit ? "bg-accent/12 text-accent underline decoration-accent underline-offset-4" : "text-fg"}>{ch}</span>;
              })}
            </p>
            <p className="text-base leading-[1.6] text-fg/85">
              Xabar muvaffaqiyatli deshifrlandi va o&apos;zgartirilgani sezilmadi. Oqimli shifr <strong className="font-semibold">yaxlitlikni
              ta&apos;minlamaydi</strong>: shifrmatndagi har bir bit ochiq matnning aynan o&apos;sha bitini boshqaradi.
            </p>
            <p className="border-l-2 border-accent pl-4 text-base leading-[1.6] text-muted">
              <span className="font-medium text-fg">Himoya:</span> ChaCha20-Poly1305 (RFC 8439). Poly1305 tegi C′ uchun mos kelmaydi va xabar
              deshifrlashdan oldin rad etiladi.
            </p>
          </div>
        ) : (
          <p className="rounded-md bg-subtle p-4 text-xs text-muted">Chap tomondagi maydonlarni to&apos;g&apos;rilang, natija shu yerda ko&apos;rinadi.</p>
        )}
      </Card>
    </div>
  );
}
