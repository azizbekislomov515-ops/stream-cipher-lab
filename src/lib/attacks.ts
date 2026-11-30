// Nonce/kalit qayta ishlatilganda oqimli shifrga qilinadigan klassik hujumlar (faqat laboratoriya uchun).

export function xor(a: Uint8Array, b: Uint8Array): Uint8Array {
  const n = Math.min(a.length, b.length);
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = a[i] ^ b[i];
  return out;
}

/** Ma'lum ochiq matn hujumi: KS = C1 ⊕ P1, keyin P2 = C2 ⊕ KS (kesishgan uzunlikda). */
export const recoverWithKnownPlaintext = (c1: Uint8Array, p1: Uint8Array, c2: Uint8Array) => xor(xor(c1, p1), c2);

// Lotin yozuvidagi o'zbek/ingliz matni uchun taxminiy harf chastotasi (ko'pdan kamga). «Chop etiladimi?» mezoni yetarli emas:
// ikki ASCII matnning XOR i kichik qiymatlar beradi va deyarli har qanday crib bilan chop etiladigan belgi chiqadi.
const FREQ = " aionrelstdkmuybhgzqxvfpjcw";
function charScore(b: number): number {
  const ch = String.fromCharCode(b);
  const i = FREQ.indexOf(ch.toLowerCase());
  if (i >= 0) return (1 - i / FREQ.length) * (ch === ch.toLowerCase() ? 1 : 0.7);
  if (".,:;!?'-".includes(ch)) return 0.3;
  return b >= 48 && b <= 57 ? 0.2 : 0;
}

export type CribHit = { pos: number; text: string; score: number };

/** Crib-dragging: x = C1⊕C2 = P1⊕P2 bo'ylab taxminiy so'zni siljitamiz; o'qiladigan natija — ikkinchi matn bo'lagi. */
export function cribDrag(x: Uint8Array, crib: Uint8Array): CribHit[] {
  const hits: CribHit[] = [];
  for (let pos = 0; pos + crib.length <= x.length; pos++) {
    const frag = crib.map((c, i) => c ^ x[pos + i]);
    const score = frag.reduce((sum, b) => sum + charScore(b), 0) / frag.length;
    hits.push({ pos, text: String.fromCharCode(...frag), score });
  }
  return hits.sort((a, b) => b.score - a.score || a.pos - b.pos);
}

/** Bit-flipping (malleability): kalitni bilmasdan, pos dagi ma'lum `known` matnni `target` ga almashtirish. */
export function bitFlip(c: Uint8Array, pos: number, known: Uint8Array, target: Uint8Array): Uint8Array {
  if (known.length !== target.length) throw new Error("Ma'lum va maqsadli bo'lak uzunligi teng bo'lishi kerak");
  if (pos < 0 || pos + known.length > c.length) throw new Error("Pozitsiya shifrmatn chegarasidan tashqarida");
  const out = c.slice();
  for (let i = 0; i < known.length; i++) out[pos + i] ^= known[i] ^ target[i];
  return out;
}

/** Tug'ilgan kun paradoksi: n ta tasodifiy b-bitli nonce ichida kamida bitta takror ehtimoli. */
export function collisionProbability(messages: number, bits: number): number {
  return -Math.expm1(-(messages * (messages - 1)) / 2 ** (bits + 1));
}
