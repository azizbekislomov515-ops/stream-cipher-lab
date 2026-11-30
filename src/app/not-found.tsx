import Link from "next/link";
import { buttonClass } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[720px] px-5 py-32 sm:px-8">
      <p className="font-mono text-xs text-accent">404 · C ⊕ ? = P</p>
      <h1 className="mt-5 font-display text-4xl tracking-[-0.02em] text-fg">Sahifa topilmadi</h1>
      <p className="mt-5 max-w-md text-lg leading-[1.6] text-muted">Bu manzil shifrlangan bo&apos;lishi mumkin, lekin kalit bizda yo&apos;q.</p>
      <Link href="/" className={buttonClass("primary", "mt-10")}>Bosh sahifaga qaytish</Link>
    </div>
  );
}
