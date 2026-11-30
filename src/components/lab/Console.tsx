import { useMemo, useState } from "react";
import { Check, Shuffle } from "lucide-react";
import {
  DEFAULT_COUNTER, NONCE_BYTES, fromHex, fromUtf8, initialState, keystream, randomBytes, roundTrace, toHex, utf8, xorStream,
  type CipherName,
} from "@/lib/ciphers";
import { Card, Field, RoleLegend, StateMatrix, spaced } from "@/components/ui";
import { Hex } from "./controls";

// Standart qiymatlar RFC 8439 §2.4.2 bilan bir xil — natijani RFC bilan solishtirish mumkin.
const DEFAULT_NONCE: Record<CipherName, string> = { chacha20: "000000000000004a00000000", salsa20: "0000004a00000000" };

function parseHex(hex: string, len: number, label: string): { bytes?: Uint8Array; error?: string } {
  try {
    const bytes = fromHex(hex);
    return bytes.length === len ? { bytes } : { error: `${label} aniq ${len} bayt bo'lishi kerak (hozir ${bytes.length})` };
  } catch {
    return { error: "Faqat hex belgilar: 0–9 va a–f" };
  }
}

const iconBtn = "grid min-h-11 min-w-11 shrink-0 place-items-center rounded-md border border-line-strong bg-surface text-muted hover:text-fg";

export function Console({ cipher }: { cipher: CipherName }) {
  const [keyHex, setKeyHex] = useState(toHex(Uint8Array.from({ length: 32 }, (_, i) => i)));
  const [nonceHex, setNonceHex] = useState(DEFAULT_NONCE[cipher]);
  const [counter, setCounter] = useState(String(DEFAULT_COUNTER[cipher]));
  const [text, setText] = useState("Ladies and Gentlemen of the class of '99: If I could offer you only one tip for the future, sunscreen would be it.");
  const [round, setRound] = useState(20);

  const key = parseHex(keyHex, 32, "Kalit");
  const nonce = parseHex(nonceHex, NONCE_BYTES[cipher], "Nonce");
  const ctr = Number(counter);
  const ctrError = counter === "" || !Number.isInteger(ctr) || ctr < 0 || (cipher === "chacha20" && ctr > 0xffffffff)
    ? `0 dan ${cipher === "chacha20" ? "4 294 967 295" : "2⁵³"} gacha butun son` : undefined;

  const r = useMemo(() => {
    if (!key.bytes || !nonce.bytes || ctrError) return null;
    const p = utf8(text);
    const c = xorStream(cipher, key.bytes, nonce.bytes, p, ctr);
    return {
      trace: roundTrace(cipher, initialState(cipher, key.bytes, nonce.bytes, ctr), 20),
      ks: keystream(cipher, key.bytes, nonce.bytes, p.length, ctr),
      c,
      ok: fromUtf8(xorStream(cipher, key.bytes, nonce.bytes, c, ctr)) === text,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cipher, keyHex, nonceHex, counter, text]);

  const changed = r && round > 0 ? Array.from(r.trace[round], (w, i) => w !== r.trace[round - 1][i]) : undefined;
  const roundName = round === 0 ? "boshlang'ich holat" : `${round}-raund · ${round % 2 ? "ustun" : cipher === "chacha20" ? "diagonal" : "qator"}`;

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <Card title="Kirish">
        <div className="space-y-5">
          <Field label="Kalit K" hint="32 bayt · hex" error={key.error}>
            <div className="flex gap-2">
              <input className="font-mono" value={keyHex} onChange={(e) => setKeyHex(e.target.value)} spellCheck={false} aria-invalid={!!key.error} />
              <button type="button" className={iconBtn} onClick={() => setKeyHex(toHex(randomBytes(32)))} aria-label="Tasodifiy kalit">
                <Shuffle className="size-4" strokeWidth={1.5} aria-hidden />
              </button>
            </div>
          </Field>
          <div className="grid gap-5 sm:grid-cols-[1fr_140px] xl:grid-cols-1">
            <Field label="Nonce N" hint={`${NONCE_BYTES[cipher]} bayt`} error={nonce.error}>
              <div className="flex gap-2">
                <input className="font-mono" value={nonceHex} onChange={(e) => setNonceHex(e.target.value)} spellCheck={false} aria-invalid={!!nonce.error} />
                <button type="button" className={iconBtn} onClick={() => setNonceHex(toHex(randomBytes(NONCE_BYTES[cipher])))} aria-label="Tasodifiy nonce">
                  <Shuffle className="size-4" strokeWidth={1.5} aria-hidden />
                </button>
              </div>
            </Field>
            <Field label="Hisoblagich" error={ctrError}>
              <input className="font-mono" inputMode="numeric" value={counter} onChange={(e) => setCounter(e.target.value.trim())} aria-invalid={!!ctrError} />
            </Field>
          </div>
          <Field label="Ochiq matn P" hint={`${utf8(text).length} bayt`}>
            <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          {r && (
            <>
              <Hex label="Kalit oqimi KS" value={spaced(toHex(r.ks))} />
              <Hex label="Shifrmatn C = P ⊕ KS" value={spaced(toHex(r.c))} />
              <p className="flex items-center gap-1.5 text-xs text-muted">
                <Check className="size-3.5" strokeWidth={1.5} aria-hidden />
                {r.ok ? "Deshifrlash tekshirildi: C ⊕ KS = P" : "Deshifrlash mos kelmadi"}
              </p>
            </>
          )}
        </div>
      </Card>

      <Card>
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-semibold text-fg">Raundlar bo&apos;yicha holat</h3>
          <span className="font-mono text-xs text-muted" aria-live="polite">{roundName}</span>
        </div>
        {r ? (
          <div className="space-y-4">
            <StateMatrix cipher={cipher} state={r.trace[round]} changed={changed} />
            <div>
              <input type="range" min={0} max={20} value={round} onChange={(e) => setRound(Number(e.target.value))} aria-label="Raund" aria-valuetext={roundName} />
              <div className="flex justify-between font-mono text-xs text-muted">
                {[0, 4, 8, 12, 16, 20].map((n) => (
                  <button key={n} type="button" onClick={() => setRound(n)} className={`relative px-1 after:absolute after:-inset-3 ${n === round ? "text-fg" : "hover:text-fg"}`}>{n}</button>
                ))}
              </div>
            </div>
            {round === 0 ? <RoleLegend /> : (
              <p className="text-xs text-muted">Ajratilgan so&apos;zlar shu raundda o&apos;zgardi: {changed?.filter(Boolean).length ?? 0} / 16.</p>
            )}
            <p className="text-xs leading-relaxed text-muted">
              20-raunddan keyin har bir so&apos;zga boshlang&apos;ich holat qo&apos;shiladi (feed-forward) va natija little-endian tartibda 64 baytli
              kalit oqimi blokiga aylanadi.
            </p>
          </div>
        ) : (
          <p className="rounded-md bg-subtle p-4 text-xs text-muted">Kirish maydonlaridagi xatoni tuzating, holat shu yerda paydo bo&apos;ladi.</p>
        )}
      </Card>
    </div>
  );
}
