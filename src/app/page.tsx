import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Kicker, RoleLegend, Section, StateMatrix, buttonClass } from "@/components/ui";
import { HeroMatrix } from "@/components/HeroMatrix";
import { fromHex, initialState } from "@/lib/ciphers";

// RFC 8439 §2.3.2 boshlang'ich holati (serverda hisoblanadi)
const RFC_WORDS = Array.from(initialState("chacha20", Uint8Array.from({ length: 32 }, (_, i) => i), fromHex("000000090000004a00000000"), 1));

const TOC = [
  ["model", "Oqimli shifrlash modeli"],
  ["salsa20", "Salsa20"],
  ["chacha20", "ChaCha20"],
  ["compare", "Taqqoslash"],
  ["security", "Xavfsizlik tahlili"],
  ["reuse", "Nonce va kalit takrori"],
  ["practice", "Amaliy tavsiyalar"],
];

const PATHS = [
  ["01", "Ishlash prinsipi", "Holat matritsasi, chorak raund, ustun, qator va diagonal raundlar, feed-forward.", "#salsa20"],
  ["02", "Xavfsizlik tahlili", "Qisqartirilgan raundlarga hujumlar, yon kanallar, malleability va nonce chegarasi.", "#security"],
  ["03", "Laboratoriya", "Two-time pad, crib-dragging, bit-flipping va diffuziya. Hammasi brauzeringizda.", "/lab"],
];

function Code({ children }: { children: string }) {
  return <pre className="overflow-x-auto rounded-lg bg-subtle p-4 font-mono text-xs leading-6 text-fg">{children}</pre>;
}

function Flow({ children, cls = "border-line bg-surface text-fg" }: { children: ReactNode; cls?: string }) {
  return <div className={`rounded-md border px-3 py-2.5 text-center font-mono text-xs ${cls}`}>{children}</div>;
}

function Figure({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="my-8">
      {children}
      <figcaption className="mt-3 text-xs text-muted">{caption}</figcaption>
    </figure>
  );
}

export default function Home() {
  return (
    <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
      {/* Hero */}
      <section className="grid gap-14 pb-20 pt-16 sm:pt-24 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <Kicker>Kurs ishi · Kriptografiya</Kicker>
          <h1 className="mt-5 text-balance font-display text-[2.441rem] leading-[1.05] tracking-[-0.02em] text-fg sm:text-4xl lg:text-[3.4rem]">
            Salsa20 va ChaCha20 oqimli shifrlash algoritmlarining ishlash prinsipi va <em>xavfsizlik tahlili</em>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-[1.6] text-muted">
            Ikki zamonaviy ARX shifrini ichkaridan ko&apos;ramiz va nonce takror ishlatilganda shifrmatn kalitsiz qanday ochilishini xavfsiz
            laboratoriyada isbotlaymiz.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="/lab" className={buttonClass("primary", "group")}>
              Laboratoriyani ochish
              <ArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden />
            </Link>
            <a href="#model" className={buttonClass("quiet")}>Nazariyani o&apos;qish</a>
          </div>
          <dl className="mt-16 grid max-w-xl grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-4">
            {[
              ["RFC 8439", "test vektorlari"],
              ["20", "raund ARX"],
              ["256 bit", "kalit"],
              ["0", "kripto kutubxona"],
            ].map(([v, k]) => (
              <div key={k} className="flex flex-col-reverse gap-1">
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="font-mono text-base text-fg">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="lg:col-span-5 lg:mt-28">
          <p className="mb-4 flex justify-between font-mono text-xs text-muted">
            <span>ChaCha20 · boshlang&apos;ich holat</span>
            <span>RFC 8439 §2.3.2</span>
          </p>
          <HeroMatrix words={RFC_WORDS} />
          <div className="mt-2"><RoleLegend /></div>
        </div>
      </section>

      {/* Yo'llar — editorial ro'yxat */}
      <nav aria-label="Bo'limlar" className="pb-24">
        <ol className="grid gap-x-10 gap-y-2 md:grid-cols-3">
          {PATHS.map(([n, t, d, href]) => (
            <li key={n}>
              <Link href={href} className="group block rounded-lg py-4 md:pr-4">
                <span className="font-mono text-xs text-accent">{n}</span>
                <span className="mt-2 flex items-center gap-2 font-display text-xl text-fg">
                  {t}
                  <ArrowRight className="size-4 -translate-x-1 opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100" strokeWidth={1.5} aria-hidden />
                </span>
                <span className="mt-2 block text-base leading-[1.6] text-muted">{d}</span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid gap-12 lg:grid-cols-[180px_minmax(0,720px)] lg:gap-20">
        <aside className="hidden lg:block">
          <nav aria-label="Mundarija" className="sticky top-28">
            <p className="mb-4 text-xs text-muted">Mundarija</p>
            <ol className="space-y-1">
              {TOC.map(([id, t]) => (
                <li key={id}>
                  <a href={`#${id}`} className="block py-1 text-xs text-muted hover:text-fg">{t}</a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>

        <article className="prose-lab min-w-0">
          <Section id="model" kicker="01" title="Oqimli shifrlash modeli">
            <p>
              Oqimli shifr ochiq matnni bayt-bayt <strong>kalit oqimi</strong> bilan XOR qiladi. Kalit oqimi maxfiy kalit <code>K</code>, ochiq{" "}
              <code>nonce N</code> va blok hisoblagichidan <code>ctr</code> psevdotasodifiy funksiya <code>F</code> yordamida hosil qilinadi.
            </p>
            <Figure caption="1-rasm. Kalit oqimi K, N va ctr dan hosil bo'ladi va ochiq matn bilan XOR qilinadi.">
              <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
                <div className="space-y-2">
                  <Flow cls="border-accent/30 bg-accent/10 text-accent">K · 256 bit</Flow>
                  <Flow cls="border-dashed border-fg/45 bg-surface text-fg">N · nonce</Flow>
                  <Flow cls="border-fg/70 bg-surface text-fg">ctr · hisoblagich</Flow>
                </div>
                <ArrowRight className="mx-auto size-4 rotate-90 text-muted sm:rotate-0" strokeWidth={1.5} aria-hidden />
                <Flow cls="border-line-strong bg-subtle text-fg">F(K, N, ctr)<br />20 raund ARX</Flow>
                <ArrowRight className="mx-auto size-4 rotate-90 text-muted sm:rotate-0" strokeWidth={1.5} aria-hidden />
                <div className="space-y-2">
                  <Flow>KS · 64 bayt/blok</Flow>
                  <Flow>C = P ⊕ KS</Flow>
                  <Flow>P = C ⊕ KS</Flow>
                </div>
              </div>
            </Figure>
            <p>
              Shifrlash va deshifrlash bitta amal, chunki <code>(P ⊕ KS) ⊕ KS = P</code>. Bu Vernam shifri g&apos;oyasi: agar KS haqiqiy tasodifiy va{" "}
              <strong>hech qachon takrorlanmasa</strong>, shifrmatn hech qanday ma&apos;lumot bermaydi. Salsa20 va ChaCha20 haqiqiy tasodifiylik
              o&apos;rniga kriptografik kuchli psevdotasodifiy oqim beradi. Shuning uchun xavfsizlik ikki shartga tayanadi: F ni tasodifiylikdan
              farqlab bo&apos;lmasligi va <code>(K, N)</code> juftligining yagonaligi.
            </p>
            <p>
              Ikkala algoritm ham <strong>hisoblagich rejimida</strong> ishlaydi: har bir 64 baytli blok mustaqil hisoblanadi, demak shifrlash parallel
              bajariladi va oqimning istalgan joyiga to&apos;g&apos;ridan-to&apos;g&apos;ri o&apos;tish mumkin.
            </p>
          </Section>

          <Section id="salsa20" kicker="02" title="Salsa20 · D. J. Bernstein, 2005">
            <p>
              Salsa20 eSTREAM tanlovi uchun taqdim etilgan, uning 12 raundli varianti (Salsa20/12) 2008-yilda dasturiy shifrlar portfeliga
              kiritilgan. Ichki holat — 4×4 matritsadagi 16 ta 32 bitli so&apos;z. Konstantalar (<code>&quot;expand 32-byte k&quot;</code>)
              diagonalda joylashadi.
            </p>
            <Figure caption="2-rasm. Salsa20 holat matritsasi va chorak raundi. Nonce 64 bit, hisoblagich 64 bit.">
              <div className="grid gap-6 sm:grid-cols-2">
                <StateMatrix cipher="salsa20" />
                <Code>{`b ^= (a + d) <<< 7
c ^= (b + a) <<< 9
d ^= (c + b) <<< 13
a ^= (d + c) <<< 18`}</Code>
              </div>
            </Figure>
            <ul>
              <li><strong>Ustun raundi:</strong> chorak raund ustunlar bo&apos;yicha (0,4,8,12), (5,9,13,1), (10,14,2,6), (15,3,7,11).</li>
              <li><strong>Qator raundi:</strong> qatorlar bo&apos;yicha (0,1,2,3), (5,6,7,4), (10,11,8,9), (15,12,13,14).</li>
              <li>10 ta qo&apos;sh raund (ustun + qator) = <strong>20 raund</strong>. Har chorak raundda so&apos;z bir marta yangilanadi.</li>
              <li>
                <strong>Feed-forward:</strong> natijaga boshlang&apos;ich holat qo&apos;shiladi (<code>out = x + s mod 2³²</code>). Busiz raundlarni teskari
                aylantirib kalitni tiklash mumkin bo&apos;lar edi.
              </li>
            </ul>
          </Section>

          <Section id="chacha20" kicker="03" title="ChaCha20 · 2008, RFC 8439">
            <p>
              ChaCha — Salsa20 ning har raundda kuchliroq diffuziya beradigan va SIMD protsessorlarda tezroq ishlaydigan varianti. IETF standarti
              RFC 8439 (avval RFC 7539). TLS 1.3, WireGuard, OpenSSH va QUIC shu algoritmdan foydalanadi.
            </p>
            <Figure caption="3-rasm. ChaCha20 (IETF) holat matritsasi va chorak raundi. Nonce 96 bit, hisoblagich 32 bit.">
              <div className="grid gap-6 sm:grid-cols-2">
                <StateMatrix cipher="chacha20" />
                <Code>{`a += b; d ^= a; d <<<= 16
c += d; b ^= c; b <<<= 12
a += b; d ^= a; d <<<= 8
c += d; b ^= c; b <<<= 7`}</Code>
              </div>
            </Figure>
            <ul>
              <li><strong>Ustun raundi:</strong> (0,4,8,12), (1,5,9,13), (2,6,10,14), (3,7,11,15).</li>
              <li><strong>Diagonal raundi:</strong> (0,5,10,15), (1,6,11,12), (2,7,8,13), (3,4,9,14), ya&apos;ni qatorlar o&apos;rniga diagonallar.</li>
              <li>Har chorak raundda so&apos;z <strong>ikki marta</strong> yangilanadi: diffuziya tezroq.</li>
              <li>RFC 8439 da hisoblagich odatda <code>1</code> dan boshlanadi; 0-blok Poly1305 kalitini yaratishga ishlatiladi.</li>
            </ul>
          </Section>

          <Section id="compare" kicker="04" title="Taqqoslash">
            <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead className="text-muted">
                  <tr className="border-b border-line-strong">
                    <th scope="col" className="py-3 pr-4 font-medium">Xususiyat</th>
                    <th scope="col" className="py-3 pr-4 font-medium">Salsa20</th>
                    <th scope="col" className="py-3 font-medium">ChaCha20 (RFC 8439)</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Yil", "2005", "2008 · IETF 2015/2018"],
                    ["Kalit", "128 yoki 256 bit", "256 bit"],
                    ["Nonce / hisoblagich", "64 / 64 bit", "96 / 32 bit"],
                    ["Raundlar", "20 (eSTREAM: 12)", "20 (8 va 12 variantlari bor)"],
                    ["Chorak raund", "so'z 1 marta yangilanadi", "so'z 2 marta yangilanadi"],
                    ["Ikkinchi raund", "qator", "diagonal"],
                    ["Eng yaxshi ma'lum hujum", "Salsa20/8 (nazariy)", "ChaCha7 (nazariy)"],
                    ["Kengaytirilgan nonce", "XSalsa20 · 192 bit", "XChaCha20 · 192 bit"],
                    ["AEAD", "XSalsa20-Poly1305", "ChaCha20-Poly1305"],
                    ["Qo'llanilishi", "NaCl, libsodium", "TLS 1.3, WireGuard, SSH, QUIC"],
                  ].map(([a, b, c]) => (
                    <tr key={a} className="border-b border-line">
                      <th scope="row" className="py-3 pr-4 font-normal text-muted">{a}</th>
                      <td className="py-3 pr-4 text-fg">{b}</td>
                      <td className="py-3 text-fg">{c}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="security" kicker="05" title="Xavfsizlik tahlili">
            <h3 className="mt-2 text-base font-semibold text-fg">Kriptoanaliz: qisqartirilgan raundlar</h3>
            <p className="mt-2">
              Ma&apos;lum hujumlar faqat raundlari kamaytirilgan versiyalarga qaratilgan. Aumasson va hammualliflari (FSE 2008) Salsa20/8 ga taxminan
              2²⁵¹, ChaCha7 ga taxminan 2²⁴⁸ murakkablikdagi hujumni ko&apos;rsatgan. Keyingi ishlar bu bahoni biroz kamaytirgan, ammo to&apos;liq 20
              raundli versiyalarga amaliy hujum ma&apos;lum emas. 20 raunddan taxminan 8 tasi buzilgan, demak xavfsizlik zaxirasi katta.
            </p>
            <h3 className="mt-10 text-base font-semibold text-fg">Yon kanallarga chidamlilik</h3>
            <p className="mt-2">
              ARX amallari ma&apos;lumotga bog&apos;liq jadval yoki shartli o&apos;tishlardan foydalanmaydi. Shu sababli dasturiy implementatsiya tabiiy
              ravishda <strong>doimiy vaqtda</strong> ishlaydi va jadvalli AES ga xos keshga asoslangan vaqt hujumlariga chidamli.
            </p>
            <h3 className="mt-10 text-base font-semibold text-fg">Yaxlitlik yo&apos;q: malleability</h3>
            <p className="mt-2">
              Oqimli shifr faqat <strong>maxfiylikni</strong> ta&apos;minlaydi. Shifrmatndagi bitni o&apos;zgartirish ochiq matnda aynan o&apos;sha bitni
              o&apos;zgartiradi, shuning uchun hujumchi kalitni bilmasdan ham ma&apos;lum maydonni almashtira oladi. Yechim — Poly1305 bilan AEAD.
            </p>
            <h3 className="mt-10 text-base font-semibold text-fg">Nonce maydoni va hisoblagich chegarasi</h3>
            <p className="mt-2">
              64 bitli nonce tasodifiy tanlansa, ~2³² xabardan keyin takror ehtimoli ~39% ga yetadi. IETF ChaCha20 da 32 bitli hisoblagich bitta xabarni
              256 GiB bilan cheklaydi. Tasodifiy nonce uchun XChaCha20 (192 bit) tavsiya etiladi. Raundlar soni nega muhimligini{" "}
              <Link href="/lab#diffusion" className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-accent">
                diffuziya tajribasida
              </Link>{" "}
              ko&apos;rish mumkin.
            </p>
          </Section>

          <Section id="reuse" kicker="06" title="Nonce va kalit takrorlanishining oqibatlari">
            <p>Ikki xabar bir xil <code>(K, N)</code> bilan shifrlansa, kalit oqimi bir xil bo&apos;ladi va XOR natijasida yo&apos;qoladi:</p>
            <div className="my-6">
              <Code>{`C1 = P1 ⊕ KS
C2 = P2 ⊕ KS
C1 ⊕ C2 = P1 ⊕ P2          ← kalit oqimi yo'qoldi`}</Code>
            </div>
            <ul>
              <li><strong>Ma&apos;lum ochiq matn:</strong> P1 ma&apos;lum bo&apos;lsa, <code>KS = C1 ⊕ P1</code> va <code>P2 = C2 ⊕ KS</code>.</li>
              <li><strong>Crib-dragging:</strong> P1 noma&apos;lum bo&apos;lsa ham, taxminiy so&apos;zni <code>P1 ⊕ P2</code> bo&apos;ylab siljitib, ikkala matn bo&apos;lakma-bo&apos;lak tiklanadi.</li>
              <li><strong>Ko&apos;p martalik pad:</strong> ko&apos;p xabar bir xil oqim bilan shifrlansa, masala chastota tahlili bilan yechiladi.</li>
              <li><strong>AEAD da og&apos;irroq:</strong> ChaCha20-Poly1305 da nonce takrorlansa, bir martalik Poly1305 kaliti ham takrorlanadi va xabarlarni qalbakilashtirish mumkin bo&apos;ladi.</li>
            </ul>
            <p className="mt-6">
              Real hodisalar: <strong>WEP</strong> (24 bitli IV tez takrorlanib, RC4 oqimi qayta ishlatilgan), <strong>MS Office 2003</strong> (hujjat
              versiyalarida bir xil RC4 IV), <strong>KRACK, 2017</strong> (WPA2 handshake&apos;ni qayta o&apos;ynatib nonce&apos;ni nolga tushirish).
              Barchasida algoritm emas, nonce boshqaruvi buzilgan.
            </p>
          </Section>

          <Section id="practice" kicker="07" title="Amaliy tavsiyalar">
            <ul>
              <li>«Yalang&apos;och» ChaCha20/Salsa20 emas, <strong>ChaCha20-Poly1305</strong> yoki <strong>XChaCha20-Poly1305</strong> AEAD ishlating.</li>
              <li>Nonce hisoblagich bo&apos;lsa, holatini ishonchli saqlang; tasodifiy bo&apos;lsa, 192 bitli XChaCha20 dan foydalaning.</li>
              <li>Kalitni CSPRNG yoki KDF (HKDF, Argon2) bilan yarating; paroldan to&apos;g&apos;ridan-to&apos;g&apos;ri foydalanmang.</li>
              <li>Bitta (K, N) bilan 256 GiB dan ortiq ma&apos;lumot shifrlamang va kalitni davriy almashtiring.</li>
              <li>O&apos;z implementatsiyangizni emas, libsodium, BoringSSL yoki WebCrypto kabi tekshirilgan kutubxonani ishlating.</li>
            </ul>
            <p className="mt-10">
              <Link href="/lab" className="group inline-flex items-center gap-2 font-medium text-fg underline decoration-line-strong underline-offset-[6px] hover:decoration-accent">
                Nazariyani laboratoriyada tekshiring
                <ArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden />
              </Link>
            </p>
          </Section>
        </article>
      </div>
    </div>
  );
}
