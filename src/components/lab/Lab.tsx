"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check } from "lucide-react";
import type { CipherName } from "@/lib/ciphers";
import { Kicker } from "@/components/ui";
import { Console } from "./Console";
import { Diffusion } from "./Diffusion";
import { NonceReuse } from "./NonceReuse";
import { BitFlip } from "./BitFlip";
import { Birthday } from "./Birthday";
import { Reports } from "./Reports";
import { Segmented } from "./controls";

const STEPS = [
  ["console", "Model"],
  ["diffusion", "Diffuziya"],
  ["reuse", "Nonce takrori"],
  ["bitflip", "Bit-flipping"],
  ["birthday", "To'qnashuv"],
  ["report", "Hisobot"],
] as const;

function Experiment({ id, n, title, aim, children }: { id: string; n: string; title: string; aim: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="grid gap-8 py-16 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12 lg:py-20">
      <header className="lg:sticky lg:top-40 lg:self-start">
        <Kicker>{n}</Kicker>
        <h2 id={`${id}-h`} className="mt-3 font-display text-2xl leading-[1.15] tracking-[-0.01em] text-fg">{title}</h2>
        <div className="mt-4 text-base leading-[1.6] text-muted">{aim}</div>
      </header>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function Lab() {
  const [cipher, setCipher] = useState<CipherName>("chacha20");
  const [active, setActive] = useState<string>(STEPS[0][0]);
  const chips = useRef<HTMLOListElement>(null);

  // Scrollspy: ko'rinib turgan bo'lim — joriy qadam; undan oldingilari bajarilgan
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-35% 0px -60% 0px" },
    );
    STEPS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  // Mobil: faol qadamni gorizontal lentada ko'rinadigan qilish (sahifani vertikal siljitmasdan)
  useEffect(() => {
    const box = chips.current;
    const el = box?.querySelector<HTMLElement>('[aria-current="step"]');
    if (box && el) box.scrollTo({ left: el.offsetLeft - 20, behavior: "smooth" });
  }, [active]);

  const activeIdx = STEPS.findIndex(([id]) => id === active);

  return (
    <>
      <div className="sticky top-16 z-10 -mx-5 border-b border-line bg-bg/90 px-5 py-3 backdrop-blur-sm sm:-mx-8 sm:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-8">
          <Segmented name="cipher" label="Algoritm" value={cipher} onChange={setCipher} full
            options={[{ value: "chacha20", label: "ChaCha20" }, { value: "salsa20", label: "Salsa20" }]} />
          <nav aria-label="Tajriba qadamlari" className="min-w-0">
            <ol ref={chips} className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 md:mx-0 md:px-0">
              {STEPS.map(([id, t], i) => {
                const state = i < activeIdx ? "done" : i === activeIdx ? "active" : "idle";
                return (
                  <li key={id} className="shrink-0">
                    <a href={`#${id}`} aria-current={state === "active" ? "step" : undefined}
                      className={`flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-xs ${
                        state === "active" ? "bg-subtle font-medium text-fg" : "text-muted hover:text-fg"}`}>
                      {state === "done" ? <Check className="size-3.5" strokeWidth={1.5} aria-label="bajarildi" /> : <span className="font-mono">{i + 1}</span>}
                      {t}
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </div>

      <Experiment id="console" n="Tajriba 1" title="Oqimli shifrlash modeli"
        aim={<>Kalit, nonce va hisoblagichdan kalit oqimi qanday hosil bo&apos;lishini kuzating. Standart qiymatlar RFC 8439 §2.4.2 bilan bir xil: ChaCha20 shifrmatni <span className="font-mono text-fg">6e 2e 35 9a…</span> bilan boshlanishi kerak.</>}>
        <Console key={cipher} cipher={cipher} />
      </Experiment>

      <Experiment id="diffusion" n="Tajriba 2" title="Diffuziya va raundlar soni"
        aim="Kalitning bitta biti o'zgarganda holat qanchalik tez aralashishini o'lchang va 20 raund nega zaxira bilan tanlanganini ko'ring.">
        <Diffusion />
      </Experiment>

      <Experiment id="reuse" n="Tajriba 3 · asosiy" title="Nonce takrorlanishi: two-time pad"
        aim="Ikki xabar bir xil kalit bilan shifrlanadi. Nonce takrorlansa, hujumchi kalitsiz ikkinchi xabarni o'qiydi; har xil nonce bilan esa hech narsa olmaydi.">
        <NonceReuse cipher={cipher} />
      </Experiment>

      <Experiment id="bitflip" n="Tajriba 4" title="Bit-flipping: yaxlitlik yo'qligi"
        aim="Hujumchi faqat xabar formatini bilgan holda shifrmatnni o'zgartiradi, qabul qiluvchi esa buni sezmaydi.">
        <BitFlip cipher={cipher} />
      </Experiment>

      <Experiment id="birthday" n="Tajriba 5" title="Nonce o'lchami va tug'ilgan kun paradoksi"
        aim="Tasodifiy nonce'lar qachon to'qnashishini hisoblang va nega 192 bitli X-variantlar kerakligini ko'ring.">
        <Birthday />
      </Experiment>

      <Experiment id="report" n="Yakun" title="Hisobot"
        aim="Tajriba xulosangizni yozing. Faqat ism, guruh va xulosa saqlanadi; kalitlar yuborilmaydi.">
        <Reports cipher={cipher} />
      </Experiment>
    </>
  );
}
