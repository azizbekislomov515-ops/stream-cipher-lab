import { useMemo, useState } from "react";
import {
  DEFAULT_COUNTER, NONCE_BYTES, fromHex, fromUtf8, initialState, keystream, randomBytes, roundTrace, toHex, utf8, xorStream,
  type CipherName,
} from "@/lib/ciphers";
import { Button, Card, Field, RoleLegend, StateMatrix, spaced } from "@/components/ui";
import { Hex } from "./controls";

// Standart qiymatlar RFC 8439 §2.4.2 bilan bir xil — natijani RFC bilan solishtirish mumkin.
const DEFAULTS: Record<CipherName, { nonce: string }> = {
  chacha20: { nonce: "000000000000004a00000000" },
  salsa20: { nonce: "0000004a00000000" },
};

export function Console({ cipher }: { cipher: CipherName }) {
  const [keyHex, setKeyHex] = useState(toHex(Uint8Array.from({ length: 32 }, (_, i) => i)));
  const [nonceHex, setNonceHex] = useState(DEFAULTS[cipher].nonce);
  const [counter, setCounter] = useState(DEFAULT_COUNTER[cipher]);
  const [text, setText] = useState("Ladies and Gentlemen of the class of '99: If I could offer you only one tip for the future, sunscreen would be it.");
  const [round, setRound] = useState(20);

  const r = useMemo(() => {
    try {
      const key = fromHex(keyHex);
      const nonce = fromHex(nonceHex);
      const p = utf8(text);
      const c = xorStream(cipher, key, nonce, p, counter);
      return {
        trace: roundTrace(cipher, initialState(cipher, key, nonce, counter), 20),
        ks: keystream(cipher, key, nonce, p.length, counter),
        c,
        back: fromUtf8(xorStream(cipher, key, nonce, c, counter)),
      };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [cipher, keyHex, nonceHex, counter, text]);

  const trace = "trace" in r ? r.trace : undefined;
  const changed = trace && round > 0 ? Array.from(trace[round], (w, i) => w !== trace[round - 1][i]) : undefined;

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Kirish ma'lumotlari">
        <div className="space-y-4">
          <Field label="Kalit K" hint="32 bayt · hex">
            <div className="flex gap-2">
              <input value={keyHex} onChange={(e) => setKeyHex(e.target.value)} spellCheck={false} />
              <Button variant="ghost" type="button" onClick={() => setKeyHex(toHex(randomBytes(32)))}>Tasodifiy</Button>
            </div>
          </Field>
          <div className="grid grid-cols-[1fr_120px] gap-3">
            <Field label="Nonce N" hint={`${NONCE_BYTES[cipher]} bayt`}>
              <div className="flex gap-2">
                <input value={nonceHex} onChange={(e) => setNonceHex(e.target.value)} spellCheck={false} />
                <Button variant="ghost" type="button" onClick={() => setNonceHex(toHex(randomBytes(NONCE_BYTES[cipher])))}>↻</Button>
              </div>
            </Field>
            <Field label="Hisoblagich">
              <input type="number" min={0} value={counter} onChange={(e) => setCounter(Number(e.target.value))} />
            </Field>
          </div>
          <Field label="Ochiq matn P" hint={`${utf8(text).length} bayt`}>
            <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          {"error" in r ? (
            <p className="rounded-md border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">{r.error}</p>
          ) : (
            <>
              <Hex label="Kalit oqimi KS" value={spaced(toHex(r.ks))} />
              <Hex label="Shifrmatn C = P ⊕ KS" value={spaced(toHex(r.c))} tone="good" />
              <p className="text-xs text-muted">
                Deshifrlash tekshiruvi:{" "}
                <span className={r.back === text ? "text-accent" : "text-danger"}>{r.back === text ? "✓ P = C ⊕ KS" : "✗ mos emas"}</span>
              </p>
            </>
          )}
        </div>
      </Card>

      <Card
        title={
          <span className="flex items-center justify-between">
            <span>Raundlar bo&apos;yicha holat (0-blok)</span>
            <span className="font-mono text-xs font-normal text-muted">
              {round === 0 ? "boshlang'ich holat" : `${round}-raund · ${round % 2 ? "ustun" : cipher === "chacha20" ? "diagonal" : "qator"}`}
            </span>
          </span>
        }
      >
        {trace ? (
          <div className="space-y-4">
            <StateMatrix cipher={cipher} state={trace[round]} changed={changed} />
            <input type="range" min={0} max={20} value={round} onChange={(e) => setRound(Number(e.target.value))} aria-label="Raund" />
            <div className="flex justify-between font-mono text-[10px] text-muted">
              {[0, 4, 8, 12, 16, 20].map((n) => <button key={n} type="button" onClick={() => setRound(n)} className="hover:text-white">{n}</button>)}
            </div>
            {round === 0 ? <RoleLegend /> : (
              <p className="text-xs text-muted">Yashil — shu raundda o&apos;zgargan so&apos;zlar ({changed?.filter(Boolean).length ?? 0}/16).</p>
            )}
            <p className="text-xs leading-5 text-muted">
              20-raunddan keyin har bir so&apos;zga boshlang&apos;ich holat qo&apos;shiladi (feed-forward) va natija little-endian tartibda 64 baytli
              kalit oqimi blokiga aylanadi.
            </p>
          </div>
        ) : <p className="text-sm text-muted">Kirish ma&apos;lumotlarini tuzating.</p>}
      </Card>
    </div>
  );
}
