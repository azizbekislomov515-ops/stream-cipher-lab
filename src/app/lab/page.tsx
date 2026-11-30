import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { Kicker } from "@/components/ui";
import { Lab } from "@/components/lab/Lab";

export const metadata: Metadata = {
  title: "Laboratoriya — nonce va kalit takrorlanishi",
  description: "Oqimli shifrlash modeli, diffuziya, two-time pad, crib-dragging va bit-flipping hujumlari bo'yicha interaktiv laboratoriya.",
};

export default function LabPage() {
  return (
    <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
      <header className="max-w-3xl pb-12 pt-16 sm:pt-20">
        <Kicker>Amaliy qism</Kicker>
        <h1 className="mt-5 text-balance font-display text-[2.441rem] leading-[1.05] tracking-[-0.02em] text-fg sm:text-4xl">
          Oqimli shifrlash modeli: nonce va kalit takrorlanishining oqibatlari
        </h1>
        <p className="mt-6 flex items-start gap-2 text-base text-muted">
          <Lock className="mt-1 size-4 shrink-0" strokeWidth={1.5} aria-hidden />
          Barcha kalitlar brauzeringizda yaratiladi va hech qayerga yuborilmaydi. Hujumlar faqat shu sahifadagi o&apos;quv ma&apos;lumotlariga
          qo&apos;llaniladi.
        </p>
      </header>
      <Lab />
    </div>
  );
}
