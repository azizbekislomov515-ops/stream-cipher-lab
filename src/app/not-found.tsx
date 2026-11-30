import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-28 text-center">
      <p className="font-mono text-sm text-accent">404 · C ⊕ KS = ?</p>
      <h1 className="mt-4 text-3xl font-semibold text-white">Sahifa topilmadi</h1>
      <p className="mt-3 text-muted">Bu manzil shifrlangan bo&apos;lishi mumkin, lekin kalit bizda yo&apos;q.</p>
      <Link href="/" className="mt-8 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-ink hover:bg-accent/90">Bosh sahifaga</Link>
    </div>
  );
}
