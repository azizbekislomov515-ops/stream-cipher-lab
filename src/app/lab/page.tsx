import type { Metadata } from "next";
import { Lab } from "@/components/lab/Lab";

export const metadata: Metadata = {
  title: "Laboratoriya — nonce va kalit takrorlanishi | Salsa20 & ChaCha20",
  description: "Oqimli shifrlash modeli, diffuziya, two-time pad, crib-dragging va bit-flipping hujumlari bo'yicha interaktiv laboratoriya.",
};

export default function LabPage() {
  return (
    <div className="mx-auto max-w-6xl px-5">
      <div className="pb-4 pt-12">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">Amaliy qism</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Oqimli shifrlash modelini o&apos;rganish: nonce va kalit takrorlanishining oqibatlari
        </h1>
        <p className="mt-4 max-w-3xl leading-7 text-text/75">
          Xavfsiz laboratoriya: barcha kalitlar sizning brauzeringizda tasodifiy yaratiladi va hech qayerga yuborilmaydi. Hujumlar faqat shu
          sahifadagi o&apos;quv ma&apos;lumotlariga qo&apos;llaniladi.
        </p>
      </div>
      <Lab />
    </div>
  );
}
