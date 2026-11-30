"use client";

import { useState } from "react";
import { ROLES, word } from "@/lib/ciphers";
import { MATRIX_TEXT, ROLE_META } from "@/components/ui";

// ChaCha20 chorak raund guruhlari (RFC 8439 §2.3): ustunlar va diagonallar
const COLUMN = (i: number) => [i % 4, (i % 4) + 4, (i % 4) + 8, (i % 4) + 12];
const DIAGONALS = [[0, 5, 10, 15], [1, 6, 11, 12], [2, 7, 8, 13], [3, 4, 9, 14]];
const DIAGONAL = (i: number) => DIAGONALS.find((d) => d.includes(i))!;

export function HeroMatrix({ words }: { words: number[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const col = sel === null ? [] : COLUMN(sel);
  const diag = sel === null ? [] : DIAGONAL(sel);

  return (
    <figure>
      <div className="@container">
      <div className={`grid grid-cols-4 gap-1.5 ${MATRIX_TEXT}`} onMouseLeave={() => setSel(null)}>
        {ROLES.chacha20.map((role, i) => {
          const inCol = col.includes(i), inDiag = diag.includes(i);
          const dim = sel !== null && !inCol && !inDiag;
          return (
            <button
              key={i}
              type="button"
              onMouseEnter={() => setSel(i)}
              onFocus={() => setSel(i)}
              onBlur={() => setSel(null)}
              aria-describedby="qr-caption"
              aria-label={`${i}-so'z, ${ROLE_META[role].name}: ${word(words[i])}`}
              className={`relative whitespace-nowrap rounded-md border px-0.5 py-3.5 text-center tabular-nums transition-opacity duration-200 ease-out ${ROLE_META[role].cls} ${
                dim ? "opacity-30" : "opacity-100"
              } ${i === sel ? "outline-2 outline-offset-2 outline-accent" : ""}`}
            >
              {word(words[i])}
              {sel !== null && (inCol || inDiag) && i !== sel && (
                <span aria-hidden className={`absolute inset-x-3 -bottom-px h-0.5 rounded-full ${inCol ? "bg-accent" : "bg-fg/60"}`} />
              )}
            </button>
          );
        })}
      </div>
      </div>
      <figcaption id="qr-caption" aria-live="polite" className="mt-4 min-h-[3.2em] text-xs leading-relaxed text-muted">
        {sel === null ? (
          "So'zni tanlang: u qaysi chorak raundlarda boshqa so'zlar bilan aralashishi ko'rinadi."
        ) : (
          <>
            <span className="text-fg">{sel}-so&apos;z</span> · ustun raundi{" "}
            <span className="font-mono text-accent">({col.join(", ")})</span> · diagonal raundi{" "}
            <span className="font-mono text-fg">({diag.join(", ")})</span>
          </>
        )}
      </figcaption>
    </figure>
  );
}
