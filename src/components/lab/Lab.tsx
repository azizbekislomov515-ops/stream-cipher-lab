"use client";

import { useEffect, useRef, useState } from "react";
import type { CipherName } from "@/lib/ciphers";
import { Section } from "@/components/ui";
import { Console } from "./Console";
import { Diffusion } from "./Diffusion";
import { NonceReuse } from "./NonceReuse";
import { BitFlip } from "./BitFlip";
import { Birthday } from "./Birthday";
import { Reports } from "./Reports";
import { Segmented } from "./controls";

const STEPS = [
  ["console", "1. Shifrlash modeli"],
  ["diffusion", "2. Diffuziya"],
  ["reuse", "3. Nonce takrori"],
  ["bitflip", "4. Bit-flipping"],
  ["birthday", "5. Nonce to'qnashuvi"],
  ["report", "6. Hisobot"],
];

export function Lab() {
  const [cipher, setCipher] = useState<CipherName>("chacha20");
  const [active, setActive] = useState(STEPS[0][0]);
  const chips = useRef<HTMLDivElement>(null);

  // Scrollspy: ko'rinib turgan bo'lim — joriy qadam; undan oldingilari bajarilgan
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    STEPS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  // Mobil: faol qadamni gorizontal lentada ko'rinadigan qilish (sahifani vertikal siljitmasdan)
  useEffect(() => {
    const box = chips.current;
    const el = box?.querySelector<HTMLElement>('[aria-current="step"]');
    if (box && el) box.scrollTo({ left: el.offsetLeft - 16, behavior: "smooth" });
  }, [active]);

  const activeIdx = STEPS.findIndex(([id]) => id === active);

  return (
    <>
      <div className="sticky top-14 z-10 -mx-5 border-b border-line/80 bg-ink/90 px-5 py-2.5 backdrop-blur">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:gap-4">
          <Segmented name="cipher" label="Algoritm" value={cipher} onChange={setCipher} full
            options={[{ value: "chacha20", label: "ChaCha20" }, { value: "salsa20", label: "Salsa20" }]} />
          <nav aria-label="Tajriba qadamlari" ref={chips} className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 md:mx-0 md:px-0">
            {STEPS.map(([id, t], i) => {
              const state = i < activeIdx ? "done" : i === activeIdx ? "active" : "idle";
              return (
                <a key={id} href={`#${id}`} aria-current={state === "active" ? "step" : undefined}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs transition ${
                    state === "active" ? "border-accent/50 bg-accent/10 font-semibold text-white"
                      : state === "done" ? "border-transparent bg-panel-2 text-muted hover:text-white"
                        : "border-transparent text-muted hover:bg-panel-2 hover:text-white"}`}>
                  {state === "done" && <span className="text-accent" aria-hidden>✓</span>}
                  {t}
                </a>
              );
            })}
          </nav>
        </div>
      </div>

      <Section id="console" kicker="Tajriba 1" title="Oqimli shifrlash modeli: kalit oqimi va raundlar">
        <p className="mb-5 max-w-3xl text-sm leading-6 text-text/75">
          Standart qiymatlar RFC 8439 §2.4.2 misoli bilan bir xil. ChaCha20 tanlanganda shifrmatn <code className="font-mono text-accent">6e 2e 35 9a…</code> bilan
          boshlanishi kerak. Raund slayderini siljitib, holat qanday aralashishini kuzating.
        </p>
        <Console key={cipher} cipher={cipher} />
      </Section>

      <Section id="diffusion" kicker="Tajriba 2" title="Diffuziya va raundlar soni">
        <Diffusion />
      </Section>

      <Section id="reuse" kicker="Tajriba 3 · asosiy" title="Nonce va kalit takrorlanishi: two-time pad hujumi">
        <p className="mb-5 max-w-3xl text-sm leading-6 text-text/75">
          Ikki xabar bir xil kalit bilan shifrlanadi. Rejimni almashtirib, nonce takrorlanganda hujum muvaffaqiyatli bo&apos;lishini,
          har xil nonce bilan esa hech narsa bermasligini solishtiring. Barcha hisob-kitoblar brauzeringizda bajariladi.
        </p>
        <NonceReuse cipher={cipher} />
      </Section>

      <Section id="bitflip" kicker="Tajriba 4" title="Bit-flipping: yaxlitlik yo'qligi">
        <BitFlip cipher={cipher} />
      </Section>

      <Section id="birthday" kicker="Tajriba 5" title="Nonce o'lchami va tug'ilgan kun paradoksi">
        <Birthday />
      </Section>

      <Section id="report" kicker="Yakun" title="Hisobot">
        <Reports cipher={cipher} />
      </Section>
    </>
  );
}
