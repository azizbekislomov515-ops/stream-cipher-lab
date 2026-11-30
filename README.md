<div align="center">

# ⊕ stream.lab

**Salsa20 va ChaCha20 oqimli shifrlash algoritmlarining ishlash prinsipi va xavfsizlik tahlili**

*Interactive lab on how Salsa20/ChaCha20 work and why nonce or key reuse breaks a stream cipher.*

[![CI](https://github.com/azizbekislomov515-ops/stream-cipher-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/azizbekislomov515-ops/stream-cipher-lab/actions/workflows/ci.yml)
[![Live](https://img.shields.io/badge/demo-stream--cipher--lab.vercel.app-4ade80?logo=vercel&logoColor=white)](https://stream-cipher-lab.vercel.app)
![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-RLS-3ecf8e?logo=supabase&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[**Jonli demo →**](https://stream-cipher-lab.vercel.app) · [Laboratoriya](https://stream-cipher-lab.vercel.app/lab) · [Dizayn (FigCraft)](design/)

<img src="docs/home.png" alt="stream.lab bosh sahifasi" width="900" />

</div>

---

## Loyiha haqida

Kurs ishi ikki qismdan iborat:

1. **Nazariya.** Oqimli shifrlash modeli, Salsa20 va ChaCha20 ning holat matritsasi, chorak raund, ustun/qator/diagonal raundlar,
   feed-forward, taqqoslash va xavfsizlik tahlili (kriptoanaliz, yon kanallar, malleability, nonce chegarasi).
2. **Amaliy qism.** Oqimli shifrlash modelini o'rganish hamda nonce va kalit takrorlanishining oqibatlarini **xavfsiz laboratoriyada**
   ko'rsatish. Barcha kalitlar brauzerda yaratiladi va hech qayerga yuborilmaydi.

| # | Tajriba | Nimani ko'rsatadi |
|---|---------|-------------------|
| 1 | Shifrlash modeli | Kalit oqimi, shifrmatn, holat matritsasining 0–20 raund bo'yicha o'zgarishi (RFC 8439 qiymatlari bilan) |
| 2 | Diffuziya | Kalitning 1 biti o'zgarganda farqli bitlar ulushi: ChaCha20 ~50% ga Salsa20 dan tezroq yetadi |
| 3 | **Two-time pad** | `C1 ⊕ C2 = P1 ⊕ P2`, ma'lum ochiq matn hujumi va crib-dragging (harf chastotasi bo'yicha baholash) |
| 4 | Bit-flipping | Kalitsiz shifrmatnni o'zgartirish: yaxlitlik yo'q, shuning uchun Poly1305 (AEAD) kerak |
| 5 | Nonce to'qnashuvi | Tug'ilgan kun paradoksi: 64 / 96 / 192 bitli nonce uchun ehtimol |
| 6 | Hisobot | Talaba xulosasini Supabase'ga topshirish |

<img src="docs/lab-nonce-reuse.png" alt="Nonce takrorlanishi tajribasi" width="900" />

## Texnik yechim

```
src/
├─ lib/
│  ├─ ciphers.ts        # Salsa20 + ChaCha20 noldan: holat, chorak raund, raund izi, kalit oqimi, diffuziya
│  ├─ attacks.ts        # two-time pad, crib-dragging, bit-flipping, tug'ilgan kun ehtimoli
│  ├─ ciphers.test.ts   # RFC 8439, ECRYPT vektorlari, OpenSSL bilan solishtirish, hujumlar
│  └─ reports.ts        # Supabase PostgREST (kutubxonasiz)
├─ components/lab/      # 6 ta tajriba + boshqaruv elementlari
└─ app/                 # Nazariya (/), Laboratoriya (/lab), OG image, sitemap, robots
supabase/migrations/    # lab_reports jadvali, RLS, rate-limit trigger
design/                 # FigCraft dizayn fayli va preview'lar
```

- **To'g'riligi:** implementatsiya RFC 8439 §2.3.2/§2.4.2, ECRYPT Salsa20 vektori va OpenSSL (`node:crypto`) bilan solishtirib tekshirilgan.
  `npm test` ni ishga tushiring.
- **Tashqi kripto kutubxonasi yo'q:** shifrlar o'quv maqsadida toza TypeScript'da yozilgan.
- **Xavfsizlik:** Supabase'da RLS yoqilgan (faqat `select` va `insert`), CHECK cheklovlari va daqiqasiga 20 ta yozuv chegarasi (trigger) bor.
  Formada honeypot va 60 soniyalik cheklov ishlaydi. CSP, `X-Frame-Options`, `Referrer-Policy` va `Permissions-Policy` sarlavhalari o'rnatilgan.
- **UX va a11y:** native radio segmented control'lar (klaviatura bilan ishlaydi), scrollspy qadamlar, nusxa olish tugmalari, `aria-live`
  holatlar, skip-link, `prefers-reduced-motion`, WCAG AA kontrast, mobil menyu.

> [!WARNING]
> Bu o'quv implementatsiyasi. Haqiqiy tizimlarda **ChaCha20-Poly1305 / XChaCha20-Poly1305** AEAD'ni libsodium, BoringSSL yoki WebCrypto
> kabi tekshirilgan kutubxonalar orqali ishlating.

## Dizayn

UI/UX FigCraft'da MCP orqali loyihalangan: rang tokenlari, tipografiya, komponentlar, desktop va mobil ekranlar
([`design/stream-lab.figcraft`](design/stream-lab.figcraft)).

| Foundations | Mobil |
|---|---|
| <img src="design/previews/foundations.png" width="520" /> | <img src="design/previews/mobile.png" width="300" /> |

## Ishga tushirish

```bash
git clone https://github.com/azizbekislomov515-ops/stream-cipher-lab.git
cd stream-cipher-lab
npm install
cp .env.example .env.local   # Supabase URL va publishable kalit
npm run dev                  # http://localhost:3000
npm test                     # test vektorlari va hujumlar
```

Supabase uchun `supabase/migrations/` dagi SQL fayllarni tartib bo'yicha bajaring.

## Deploy

[Vercel](https://vercel.com): repo ulangan, `main` ga har bir push production'ga chiqadi. Environment Variables bo'limida
`NEXT_PUBLIC_SUPABASE_URL` va `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` bo'lishi kerak.

## Manbalar

- D. J. Bernstein, *The Salsa20 family of stream ciphers* (2008) va *ChaCha, a variant of Salsa20* (2008)
- Y. Nir, A. Langley, [RFC 8439: ChaCha20 and Poly1305 for IETF Protocols](https://www.rfc-editor.org/rfc/rfc8439) (2018)
- J.-P. Aumasson va boshq., *New Features of Latin Dances: Analysis of Salsa, ChaCha, and Rumba*, FSE 2008
- M. Vanhoef, F. Piessens, *Key Reinstallation Attacks (KRACK)*, CCS 2017

## Litsenziya

[MIT](LICENSE)
