import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { NavLinks } from "@/components/NavLinks";
import { REPO_URL, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Salsa20 va ChaCha20 — ishlash prinsipi va xavfsizlik tahlili", template: "%s · stream.lab" },
  description:
    "Oqimli shifrlash algoritmlari Salsa20 va ChaCha20: ARX tuzilmasi, raundlar, kriptoanaliz hamda nonce/kalit takrorlanishi oqibatlarini ko'rsatuvchi interaktiv laboratoriya.",
  openGraph: { type: "website", locale: "uz_UZ", siteName: "stream.lab", url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#07090d", colorScheme: "dark" };

function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 fill-current" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8a8 8 0 0 0 5.47 7.59c.4.07.55-.17.55-.38v-1.34c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.72 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.65-.89-3.65-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a href="#main" className="sr-only z-50 rounded-md bg-accent px-4 py-2 font-medium text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-3">
          Asosiy kontentga o&apos;tish
        </a>
        <header className="sticky top-0 z-20 h-14 border-b border-line/80 bg-ink/85 backdrop-blur">
          <nav aria-label="Asosiy" className="mx-auto flex h-full max-w-6xl items-center gap-4 px-5">
            <Link href="/" className="flex items-center gap-2.5 font-mono text-[15px] font-bold text-white" aria-label="stream.lab — bosh sahifa">
              <span className="grid size-[30px] place-items-center rounded-lg bg-accent/15 text-accent" aria-hidden>⊕</span>
              <span>stream<span className="text-accent">.lab</span></span>
            </Link>
            <div className="ml-auto hidden items-center gap-1 sm:flex">
              <NavLinks />
              <span className="mx-2 h-5 w-px bg-line" aria-hidden />
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-md border border-line px-3 py-1.5 text-sm text-text transition hover:border-accent/50 hover:text-white">
                <GitHubIcon /> GitHub <span className="sr-only">(yangi oynada)</span>
              </a>
            </div>
            <details className="group relative ml-auto sm:hidden">
              <summary aria-label="Menyu" className="grid size-9 cursor-pointer list-none place-items-center rounded-lg border border-line text-text [&::-webkit-details-marker]:hidden">
                <span aria-hidden className="group-open:hidden">☰</span>
                <span aria-hidden className="hidden group-open:inline">✕</span>
              </summary>
              <div className="absolute right-0 top-11 flex w-52 flex-col gap-1 rounded-xl border border-line bg-panel p-2 shadow-2xl shadow-black/60">
                <NavLinks className="py-2.5" />
                <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm text-muted hover:bg-panel-2 hover:text-white">
                  <GitHubIcon /> GitHub
                </a>
              </div>
            </details>
          </nav>
        </header>
        <main id="main" className="flex-1">{children}</main>
        <footer className="border-t border-line/80">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>
              O&apos;quv loyihasi · RFC 8439 va ECRYPT test vektorlari bilan tekshirilgan · Ishlab chiqarishda libsodium kabi tekshirilgan
              kutubxonalardan foydalaning
            </p>
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="flex shrink-0 items-center gap-2 hover:text-white">
              <GitHubIcon /> Manba kodi
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
