import type { ReactNode } from "react";
import Link from "next/link";
import { Card, RoleLegend, Section, StateMatrix } from "@/components/ui";
import { fromHex, initialState } from "@/lib/ciphers";

const RFC_STATE = initialState("chacha20", Uint8Array.from({ length: 32 }, (_, i) => i), fromHex("000000090000004a00000000"), 1);

const TOC = [
  ["model", "Oqimli shifrlash modeli"],
  ["salsa20", "Salsa20"],
  ["chacha20", "ChaCha20"],
  ["compare", "Taqqoslash"],
  ["security", "Xavfsizlik tahlili"],
  ["reuse", "Nonce va kalit takrorlanishi"],
  ["practice", "Amaliy tavsiyalar"],
];

function Code({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-lg border border-line bg-ink p-4 font-mono text-xs leading-6 text-text/90">{children}</pre>
  );
}

function Box({ children, tone }: { children: ReactNode; tone: string }) {
  return <div className={`rounded-lg border px-3 py-2 text-center font-mono text-xs ${tone}`}>{children}</div>;
}

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-5">
      {/* Hero */}
      <div className="grid gap-12 pb-12 pt-14 sm:pt-20 lg:grid-cols-[1.35fr_1fr] lg:items-center">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/5 px-3 py-1 font-mono text-xs text-accent">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden /> Kurs ishi · Kriptografiya
          </p>
          <h1 className="mt-5 text-balance text-4xl font-semibold leading-[1.12] tracking-tight text-white sm:text-5xl">
            Salsa20 va ChaCha20 oqimli shifrlash algoritmlarining ishlash prinsipi va xavfsizlik tahlili
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-text/75">
            ARX (qo&apos;shish, aylantirish, XOR) tuzilmasiga asoslangan ikki zamonaviy oqimli shifrni ichkaridan ko&apos;ramiz. Amaliy qismda esa
            nonce yoki kalit takror ishlatilganda shifrmatn qanday qilib kalitsiz ochilishini xavfsiz laboratoriyada isbotlaymiz.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/lab" className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-accent/90">
              Laboratoriyani ochish →
            </Link>
            <a href="#model" className="rounded-lg border border-line px-5 py-2.5 text-sm font-medium transition hover:border-accent/50 hover:text-white">
              Nazariyadan boshlash
            </a>
          </div>
          <dl className="mt-10 grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-panel/70 sm:grid-cols-4">
            {[
              ["RFC 8439", "test vektorlari ✓"],
              ["20", "raund ARX"],
              ["256 bit", "kalit"],
              ["0", "tashqi kutubxona"],
            ].map(([big, small]) => (
              <div key={big} className="border-line px-4 py-3.5 [&:not(:last-child)]:border-r max-sm:[&:nth-child(2)]:border-r-0 max-sm:[&:nth-child(-n+2)]:border-b">
                <dt className="sr-only">{small}</dt>
                <dd className="font-mono text-lg font-semibold text-white">{big}</dd>
                <dd className="text-xs text-muted" aria-hidden>{small}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Card className="space-y-4 shadow-[0_20px_60px_-10px_rgb(74_222_128/0.15)]">
          <div className="flex items-center justify-between font-mono text-xs text-muted">
            <span>ChaCha20 boshlang&apos;ich holati</span>
            <span>16 × 32 bit</span>
          </div>
          <StateMatrix cipher="chacha20" state={RFC_STATE} />
          <RoleLegend />
          <p className="text-xs leading-5 text-muted">RFC 8439 §2.3.2 misoli: kalit 00…1f, hisoblagich 1, nonce 00:00:00:09:00:00:00:4a:00:00:00:00.</p>
        </Card>
      </div>

      <nav aria-label="Bo'limlar" className="grid gap-4 pb-8 md:grid-cols-3">
        {[
          ["01", "Ishlash prinsipi", "Holat matritsasi, chorak raund, ustun/diagonal raundlar va feed-forward.", "#salsa20"],
          ["02", "Xavfsizlik tahlili", "Qisqartirilgan raundlarga hujumlar, yon kanallar, malleability, nonce chegarasi.", "#security"],
          ["03", "Laboratoriya", "Two-time pad, crib-dragging, bit-flipping va diffuziya: brauzerda, xavfsiz.", "/lab"],
        ].map(([n, t, d, href]) => (
          <Link key={n} href={href} className="group rounded-xl border border-line bg-panel/80 p-5 transition hover:-translate-y-0.5 hover:border-accent/40">
            <span className="font-mono text-xs text-accent">{n}</span>
            <span className="mt-2 block text-lg font-semibold text-white">{t}</span>
            <span className="mt-1.5 block text-sm leading-6 text-muted">{d}</span>
            <span className="mt-3 inline-block text-sm font-medium text-accent transition group-hover:translate-x-0.5">Ochish →</span>
          </Link>
        ))}
      </nav>

      <div className="grid gap-10 lg:grid-cols-[200px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-1 border-l border-line text-sm">
            {TOC.map(([id, t]) => (
              <a key={id} href={`#${id}`} className="block border-l border-transparent py-1 pl-4 -ml-px text-muted hover:border-accent hover:text-white">
                {t}
              </a>
            ))}
          </nav>
        </aside>

        <article className="prose-lab min-w-0">
          <Section id="model" kicker="01" title="Oqimli shifrlash modeli">
            <p>
              Oqimli shifr ochiq matnni bayt-bayt (yoki bit-bit) <strong>kalit oqimi</strong> bilan XOR qiladi. Kalit oqimi maxfiy kalit
              <code>K</code>, ochiq <code>nonce N</code> va blok hisoblagichidan <code>ctr</code> psevdotasodifiy funksiya <code>F</code> yordamida
              hosil qilinadi:
            </p>
            <div className="my-6 grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
              <div className="space-y-2">
                <Box tone="border-role-k/40 text-role-k">K — 256 bit</Box>
                <Box tone="border-role-n/40 text-role-n">N — nonce</Box>
                <Box tone="border-role-p/40 text-role-p">ctr — hisoblagich</Box>
              </div>
              <span className="text-center text-muted">→</span>
              <Box tone="border-accent/50 bg-accent/10 text-white">F(K, N, ctr)<br />20 raund ARX</Box>
              <span className="text-center text-muted">→</span>
              <div className="space-y-2">
                <Box tone="border-line text-text">KS (64 bayt / blok)</Box>
                <Box tone="border-line text-text">C = P ⊕ KS</Box>
                <Box tone="border-line text-text">P = C ⊕ KS</Box>
              </div>
            </div>
            <p>
              Shifrlash va deshifrlash bitta amal, chunki <code>(P ⊕ KS) ⊕ KS = P</code>. Bu Vernam shifri (one-time pad) g&apos;oyasi: agar KS haqiqiy
              tasodifiy va <strong>hech qachon takrorlanmasa</strong>, shifrmatn hech qanday ma&apos;lumot bermaydi. Salsa20/ChaCha20 haqiqiy tasodifiylik
              o&apos;rniga kriptografik kuchli psevdotasodifiy oqim beradi, shuning uchun xavfsizlik ikki shartga tayanadi: F ning
              tasodifiylikdan farqlab bo&apos;lmasligi va <code>(K, N)</code> juftligining yagonaligi.
            </p>
            <p>
              Ikkala algoritm ham <strong>hisoblagich rejimida</strong> ishlaydi: har bir 64 baytli blok mustaqil hisoblanadi, demak shifrlash
              parallel bajariladi va oqimning istalgan joyiga to&apos;g&apos;ridan-to&apos;g&apos;ri o&apos;tish mumkin (random access).
            </p>
          </Section>

          <Section id="salsa20" kicker="02" title="Salsa20 (D. J. Bernstein, 2005)">
            <p>
              Salsa20 eSTREAM tanlovi uchun taqdim etilgan va uning 12 raundli varianti (Salsa20/12) 2008-yilda dasturiy shifrlar portfeliga
              kiritilgan. Ichki holat — 4×4 matritsadagi 16 ta 32 bitli so&apos;z. Konstantalar (<code>&quot;expand 32-byte k&quot;</code>) diagonalda
              joylashadi:
            </p>
            <div className="my-6 grid gap-6 md:grid-cols-2">
              <Card title="Salsa20 holat matritsasi">
                <StateMatrix cipher="salsa20" />
                <p className="!mt-3 text-xs text-muted">Nonce 64 bit, hisoblagich 64 bit → bitta nonce bilan 2⁷⁰ baytgacha.</p>
              </Card>
              <Card title="Salsa20 chorak raundi (quarter-round)">
                <Code>{`b ^= (a + d) <<< 7
c ^= (b + a) <<< 9
d ^= (c + b) <<< 13
a ^= (d + c) <<< 18`}</Code>
                <p className="!mt-3 text-xs text-muted">Har bir so&apos;z bir marta yangilanadi.</p>
              </Card>
            </div>
            <ul>
              <li><strong>Ustun raundi:</strong> 4 ta chorak raund ustunlar bo&apos;yicha (0,4,8,12), (5,9,13,1), (10,14,2,6), (15,3,7,11).</li>
              <li><strong>Qator raundi:</strong> qatorlar bo&apos;yicha (0,1,2,3), (5,6,7,4), (10,11,8,9), (15,12,13,14).</li>
              <li>10 ta qo&apos;sh raund (ustun + qator) = <strong>20 raund</strong>.</li>
              <li>
                <strong>Feed-forward:</strong> natijaga boshlang&apos;ich holat qo&apos;shiladi (<code>out = x + s mod 2³²</code>). Busiz raundlarni
                teskari aylantirib kalitni tiklash mumkin bo&apos;lar edi.
              </li>
            </ul>
          </Section>

          <Section id="chacha20" kicker="03" title="ChaCha20 (2008, RFC 8439)">
            <p>
              ChaCha — Salsa20 ning har raundda kuchliroq diffuziya beradigan, SIMD protsessorlarda tezroq ishlaydigan varianti. IETF standarti
              RFC 8439 (avval RFC 7539) va TLS 1.3, WireGuard, OpenSSH, Android/Chrome&apos;dagi HTTPS shu algoritmdan foydalanadi.
            </p>
            <div className="my-6 grid gap-6 md:grid-cols-2">
              <Card title="ChaCha20 holat matritsasi (IETF)">
                <StateMatrix cipher="chacha20" />
                <p className="!mt-3 text-xs text-muted">Nonce 96 bit, hisoblagich 32 bit → bitta (K, N) bilan 256 GiB.</p>
              </Card>
              <Card title="ChaCha20 chorak raundi">
                <Code>{`a += b; d ^= a; d <<<= 16
c += d; b ^= c; b <<<= 12
a += b; d ^= a; d <<<= 8
c += d; b ^= c; b <<<= 7`}</Code>
                <p className="!mt-3 text-xs text-muted">Har bir so&apos;z ikki marta yangilanadi: diffuziya tezroq.</p>
              </Card>
            </div>
            <ul>
              <li><strong>Ustun raundi:</strong> (0,4,8,12), (1,5,9,13), (2,6,10,14), (3,7,11,15).</li>
              <li><strong>Diagonal raundi:</strong> (0,5,10,15), (1,6,11,12), (2,7,8,13), (3,4,9,14), ya&apos;ni qatorlar o&apos;rniga diagonallar.</li>
              <li>Konstantalar birinchi qatorda, kalit 2–3-qatorlarda: matritsa qatorlari SIMD registrlariga tabiiy joylashadi.</li>
              <li>RFC 8439 da hisoblagich odatda <code>1</code> dan boshlanadi; 0-blok Poly1305 kalitini yaratishga ishlatiladi.</li>
            </ul>
          </Section>

          <Section id="compare" kicker="04" title="Taqqoslash">
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="w-full text-left text-sm">
                <thead className="bg-panel-2 text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3">Xususiyat</th>
                    <th className="px-4 py-3">Salsa20</th>
                    <th className="px-4 py-3">ChaCha20 (RFC 8439)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {[
                    ["Yil / muallif", "2005, D. J. Bernstein", "2008, D. J. Bernstein; IETF 2015/2018"],
                    ["Kalit", "128 yoki 256 bit", "256 bit"],
                    ["Nonce / hisoblagich", "64 / 64 bit", "96 / 32 bit (asl variant: 64 / 64)"],
                    ["Raundlar", "20 (eSTREAM: 12)", "20 (8 va 12 variantlari ham bor)"],
                    ["Chorak raund", "4 ta XOR-qo'shish-aylantirish, so'z 1 marta", "4 ta ARX qadam, so'z 2 marta"],
                    ["Ikkinchi raund turi", "Qator raundi", "Diagonal raundi"],
                    ["Ma'lum eng yaxshi hujum", "Salsa20/8 (nazariy)", "ChaCha7 (nazariy)"],
                    ["Kengaytirilgan nonce", "XSalsa20 (192 bit)", "XChaCha20 (192 bit)"],
                    ["AEAD juftligi", "XSalsa20-Poly1305 (NaCl secretbox)", "ChaCha20-Poly1305"],
                    ["Qo'llanilishi", "NaCl/libsodium", "TLS 1.3, WireGuard, SSH, QUIC"],
                  ].map(([a, b, c]) => (
                    <tr key={a} className="hover:bg-panel-2/50">
                      <td className="px-4 py-3 text-muted">{a}</td>
                      <td className="px-4 py-3">{b}</td>
                      <td className="px-4 py-3">{c}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="security" kicker="05" title="Xavfsizlik tahlili">
            <div className="grid gap-4 md:grid-cols-2">
              <Card title="Kriptoanaliz: qisqartirilgan raundlar">
                <p className="text-sm">
                  Ma&apos;lum hujumlar faqat raundlari kamaytirilgan versiyalarga qaratilgan. Aumasson va hammualliflari (FSE 2008) differensial
                  usul va «probabilistic neutral bits» yordamida Salsa20/8 ga taxminan 2²⁵¹, ChaCha7 ga taxminan 2²⁴⁸ murakkablikdagi hujumni
                  ko&apos;rsatgan. Keyingi ishlar bu bahoni biroz kamaytirgan, ammo to&apos;liq 20 raundli versiyalarga amaliy hujum ma&apos;lum emas.
                  Xavfsizlik zaxirasi katta: 20 raunddan taxminan 8 tasi buzilgan.
                </p>
              </Card>
              <Card title="Yon kanallarga chidamlilik">
                <p className="text-sm">
                  ARX amallari (32 bitli qo&apos;shish, aylantirish, XOR) ma&apos;lumotga bog&apos;liq jadval yoki shartli o&apos;tishlardan foydalanmaydi.
                  Shu sababli dasturiy implementatsiya tabiiy ravishda <strong>doimiy vaqtda</strong> ishlaydi va AES ning jadvalli dasturiy
                  variantlariga xos keshga asoslangan vaqt hujumlariga chidamli.
                </p>
              </Card>
              <Card title="Yaxlitlik yo'q: malleability">
                <p className="text-sm">
                  Oqimli shifr faqat <strong>maxfiylikni</strong> ta&apos;minlaydi. Shifrmatnda bitni o&apos;zgartirish ochiq matnda aynan o&apos;sha bitni
                  o&apos;zgartiradi. Hujumchi kalitni bilmasdan ham, ma&apos;lum maydonni (masalan, summani) almashtira oladi. Yechim — Poly1305 bilan
                  AEAD (ChaCha20-Poly1305).
                </p>
              </Card>
              <Card title="Nonce maydoni va hisoblagich chegarasi">
                <p className="text-sm">
                  64 bitli nonce tasodifiy tanlansa, tug&apos;ilgan kun paradoksi bo&apos;yicha ~2³² xabardan keyin takror ehtimoli ~39% ga yetadi. IETF
                  ChaCha20 da 32 bitli hisoblagich bitta xabarni 256 GiB bilan cheklaydi; to&apos;lib ketsa, oqim takrorlanadi. Tasodifiy nonce
                  uchun XChaCha20 (192 bit) tavsiya etiladi.
                </p>
              </Card>
            </div>
            <p className="!mt-6">
              Laboratoriyadagi <Link href="/lab#diffusion" className="text-accent underline-offset-4 hover:underline">diffuziya tajribasi</Link> raundlar
              soni nima uchun muhimligini ko&apos;rsatadi. Kalitning bitta biti o&apos;zgarganda, bir necha raunddan keyin holat bitlarining ~50% i
              o&apos;zgarishi kerak (ko&apos;chki effekti). ChaCha bu nuqtaga Salsa20 dan tezroq yetadi.
            </p>
          </Section>

          <Section id="reuse" kicker="06" title="Nonce va kalit takrorlanishining oqibatlari">
            <p>
              Agar ikki xabar bir xil <code>(K, N)</code> bilan shifrlansa, kalit oqimi bir xil bo&apos;ladi va u XOR natijasida yo&apos;qoladi:
            </p>
            <Code>{`C1 = P1 ⊕ KS
C2 = P2 ⊕ KS
C1 ⊕ C2 = P1 ⊕ KS ⊕ P2 ⊕ KS = P1 ⊕ P2      ← kalit butunlay yo'qoldi`}</Code>
            <ul>
              <li><strong>Ma&apos;lum ochiq matn:</strong> P1 ma&apos;lum bo&apos;lsa, <code>KS = C1 ⊕ P1</code>, keyin <code>P2 = C2 ⊕ KS</code>. Shu (K, N) bilan shifrlangan istalgan xabar ochiladi.</li>
              <li><strong>Crib-dragging:</strong> P1 noma&apos;lum bo&apos;lsa ham, taxminiy so&apos;zni (&quot;parol&quot;, &quot;the &quot;) <code>P1 ⊕ P2</code> bo&apos;ylab siljitib, ikkala matnni bo&apos;lakma-bo&apos;lak tiklash mumkin.</li>
              <li><strong>Statistik tahlil:</strong> ko&apos;p xabar bir xil oqim bilan shifrlansa, masala «ko&apos;p martalik pad»ga aylanadi va chastota tahlili bilan yechiladi.</li>
              <li><strong>AEAD da yanada og&apos;ir:</strong> ChaCha20-Poly1305 da nonce takrorlansa, bir martalik Poly1305 kaliti ham takrorlanadi va hujumchi xabarlarni qalbakilashtira oladi.</li>
            </ul>
            <p className="!mt-4">
              Real hodisalar: <strong>WEP</strong> (24 bitli IV tez takrorlanib, RC4 oqimi qayta ishlatilgan), <strong>MS Office 2003</strong> (RC4
              hujjat versiyalarida bir xil IV), <strong>KRACK, 2017</strong> (WPA2 handshake&apos;ni qayta o&apos;ynatib nonce&apos;ni nolga tushirish).
              Barchasida shifr algoritmi emas, nonce boshqaruvi buzilgan.
            </p>
          </Section>

          <Section id="practice" kicker="07" title="Amaliy tavsiyalar">
            <ul>
              <li>Hech qachon «yalang&apos;och» ChaCha20/Salsa20 ishlatmang: <strong>ChaCha20-Poly1305</strong> yoki <strong>XChaCha20-Poly1305</strong> AEAD tanlang.</li>
              <li>Nonce: hisoblagich bo&apos;lsa, holatni ishonchli saqlang. Tasodifiy bo&apos;lsa, 192 bitli XChaCha20 dan foydalaning.</li>
              <li>Kalitni CSPRNG yoki KDF (HKDF, Argon2) bilan yarating; paroldan to&apos;g&apos;ridan-to&apos;g&apos;ri foydalanmang.</li>
              <li>Bitta (K, N) bilan 256 GiB dan ortiq ma&apos;lumot shifrlamang; kalitni davriy almashtiring (rekeying).</li>
              <li>O&apos;zingiz yozgan implementatsiyani emas, libsodium, BoringSSL, WebCrypto/Node kabi tekshirilgan kutubxonani ishlating.</li>
            </ul>
            <div className="mt-8 rounded-xl border border-accent/30 bg-accent/5 p-6">
              <p className="!text-white">
                Nazariyani amalda tekshiring: laboratoriyada nonce takrorlanganda shifrmatn kalitsiz qanday ochilishini o&apos;zingiz ko&apos;rasiz.
              </p>
              <Link href="/lab" className="mt-4 inline-block rounded-md bg-accent px-5 py-2.5 text-sm font-semibold text-ink hover:bg-accent/90">
                Laboratoriyaga o&apos;tish →
              </Link>
            </div>
          </Section>
        </article>
      </div>
    </div>
  );
}
