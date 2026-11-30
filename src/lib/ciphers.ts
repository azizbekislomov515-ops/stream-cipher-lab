// Salsa20 (Bernstein, 2005) va ChaCha20 (Bernstein 2008, RFC 8439) — o'quv maqsadidagi toza TS implementatsiya.
// Ishlab chiqarishda faqat tekshirilgan kutubxonalardan (libsodium, WebCrypto/Node, BoringSSL) foydalaning.

export type CipherName = "salsa20" | "chacha20";
export type Role = "c" | "k" | "n" | "p"; // konstanta, kalit, nonce, hisoblagich (position)

export const NONCE_BYTES: Record<CipherName, number> = { salsa20: 8, chacha20: 12 };
export const DEFAULT_COUNTER: Record<CipherName, number> = { salsa20: 0, chacha20: 1 };
const MAX_COUNTER: Record<CipherName, number> = { salsa20: Number.MAX_SAFE_INTEGER, chacha20: 0xffffffff };

// "expand 32-byte k"
const SIGMA = [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574];

const rotl = (v: number, c: number) => ((v << c) | (v >>> (32 - c))) >>> 0;

function words(bytes: Uint8Array): Uint32Array {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const w = new Uint32Array(bytes.length / 4);
  for (let i = 0; i < w.length; i++) w[i] = dv.getUint32(i * 4, true);
  return w;
}

export const ROLES: Record<CipherName, Role[]> = {
  // c k k k / k c n n / p p c k / k k k c
  salsa20: ["c", "k", "k", "k", "k", "c", "n", "n", "p", "p", "c", "k", "k", "k", "k", "c"],
  // c c c c / k k k k / k k k k / p n n n
  chacha20: ["c", "c", "c", "c", "k", "k", "k", "k", "k", "k", "k", "k", "p", "n", "n", "n"],
};

export function initialState(cipher: CipherName, key: Uint8Array, nonce: Uint8Array, counter: number): Uint32Array {
  if (key.length !== 32) throw new Error("Kalit aniq 32 bayt (256 bit) bo'lishi kerak");
  if (nonce.length !== NONCE_BYTES[cipher]) throw new Error(`Nonce ${cipher} uchun ${NONCE_BYTES[cipher]} bayt bo'lishi kerak`);
  if (!Number.isInteger(counter) || counter < 0 || counter > MAX_COUNTER[cipher])
    throw new Error(`Hisoblagich 0…${MAX_COUNTER[cipher]} oralig'ida bo'lishi kerak`);
  const k = words(key);
  const n = words(nonce);
  const s = new Uint32Array(16);
  if (cipher === "chacha20") {
    s.set(SIGMA, 0);
    s.set(k, 4);
    s[12] = counter;
    s.set(n, 13);
  } else {
    [s[0], s[5], s[10], s[15]] = SIGMA;
    s.set(k.subarray(0, 4), 1);
    s.set(k.subarray(4), 11);
    s[6] = n[0];
    s[7] = n[1];
    s[8] = counter >>> 0;
    s[9] = Math.floor(counter / 2 ** 32);
  }
  return s;
}

type QR = [number, number, number, number];
const PLAN: Record<CipherName, [QR[], QR[]]> = {
  salsa20: [
    [[0, 4, 8, 12], [5, 9, 13, 1], [10, 14, 2, 6], [15, 3, 7, 11]], // ustun raundi
    [[0, 1, 2, 3], [5, 6, 7, 4], [10, 11, 8, 9], [15, 12, 13, 14]], // qator raundi
  ],
  chacha20: [
    [[0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15]], // ustun raundi
    [[0, 5, 10, 15], [1, 6, 11, 12], [2, 7, 8, 13], [3, 4, 9, 14]], // diagonal raundi
  ],
};

function qrSalsa(x: Uint32Array, a: number, b: number, c: number, d: number) {
  x[b] ^= rotl((x[a] + x[d]) >>> 0, 7);
  x[c] ^= rotl((x[b] + x[a]) >>> 0, 9);
  x[d] ^= rotl((x[c] + x[b]) >>> 0, 13);
  x[a] ^= rotl((x[d] + x[c]) >>> 0, 18);
}

function qrChacha(x: Uint32Array, a: number, b: number, c: number, d: number) {
  x[a] += x[b]; x[d] = rotl(x[d] ^ x[a], 16);
  x[c] += x[d]; x[b] = rotl(x[b] ^ x[c], 12);
  x[a] += x[b]; x[d] = rotl(x[d] ^ x[a], 8);
  x[c] += x[d]; x[b] = rotl(x[b] ^ x[c], 7);
}

/** r — 0 dan boshlanuvchi raund raqami: juft = ustun raundi, toq = qator/diagonal raundi. Holatni joyida o'zgartiradi. */
export function applyRound(cipher: CipherName, x: Uint32Array, r: number) {
  const qr = cipher === "chacha20" ? qrChacha : qrSalsa;
  for (const [a, b, c, d] of PLAN[cipher][r % 2]) qr(x, a, b, c, d);
}

/** Raundlar izi: [kirish holati, 1-raunddan keyin, …, n-raunddan keyin]. */
export function roundTrace(cipher: CipherName, state: Uint32Array, n: number): Uint32Array[] {
  const out = [state.slice()];
  const x = state.slice();
  for (let r = 0; r < n; r++) {
    applyRound(cipher, x, r);
    out.push(x.slice());
  }
  return out;
}

/** Bitta 64 baytli kalit oqimi bloki. rounds — qisqartirilgan variantlarni (Salsa20/8, ChaCha8 …) o'rganish uchun. */
export function block(cipher: CipherName, key: Uint8Array, nonce: Uint8Array, counter: number, rounds = 20): Uint8Array {
  const s = initialState(cipher, key, nonce, counter);
  const x = s.slice();
  for (let r = 0; r < rounds; r++) applyRound(cipher, x, r);
  const out = new Uint8Array(64);
  const dv = new DataView(out.buffer);
  for (let i = 0; i < 16; i++) dv.setUint32(i * 4, (x[i] + s[i]) >>> 0, true); // feed-forward
  return out;
}

export function keystream(cipher: CipherName, key: Uint8Array, nonce: Uint8Array, length: number, counter = DEFAULT_COUNTER[cipher]): Uint8Array {
  const out = new Uint8Array(length);
  for (let off = 0, ctr = counter; off < length; off += 64, ctr++) {
    out.set(block(cipher, key, nonce, ctr).subarray(0, Math.min(64, length - off)), off);
  }
  return out;
}

/** Shifrlash va deshifrlash bitta amal: C = P ⊕ KS. */
export function xorStream(cipher: CipherName, key: Uint8Array, nonce: Uint8Array, data: Uint8Array, counter = DEFAULT_COUNTER[cipher]): Uint8Array {
  const ks = keystream(cipher, key, nonce, data.length, counter);
  return data.map((b, i) => b ^ ks[i]);
}

/** Kalitning bitta bitini o'zgartirib, har raunddan keyin holatdagi farqlanuvchi bitlar ulushi (0…1). Ideal ≈ 0.5. */
export function diffusionCurve(cipher: CipherName, maxRounds = 20, trials = 48): number[] {
  const sums = new Array(maxRounds + 1).fill(0);
  for (let t = 0; t < trials; t++) {
    const key = randomBytes(32);
    const nonce = randomBytes(NONCE_BYTES[cipher]);
    const key2 = key.slice();
    const bit = t % 256;
    key2[bit >> 3] ^= 1 << (bit & 7);
    const a = roundTrace(cipher, initialState(cipher, key, nonce, 0), maxRounds);
    const b = roundTrace(cipher, initialState(cipher, key2, nonce, 0), maxRounds);
    for (let r = 0; r <= maxRounds; r++) sums[r] += hamming32(a[r], b[r]) / 512;
  }
  return sums.map((s) => s / trials);
}

export function hamming32(a: Uint32Array, b: Uint32Array): number {
  let n = 0;
  for (let i = 0; i < a.length; i++) {
    let v = (a[i] ^ b[i]) >>> 0;
    while (v) { v &= v - 1; n++; }
  }
  return n;
}

// ── yordamchilar ──────────────────────────────────────────────────────────────
export const randomBytes = (n: number) => crypto.getRandomValues(new Uint8Array(n));
export const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
export const word = (w: number) => w.toString(16).padStart(8, "0");

export function fromHex(hex: string): Uint8Array {
  const h = hex.replace(/[\s:]/g, "");
  if (h.length % 2 || /[^0-9a-f]/i.test(h)) throw new Error("Noto'g'ri hex qiymat");
  return Uint8Array.from(h.match(/../g) ?? [], (x) => parseInt(x, 16));
}

export const utf8 = (s: string) => new TextEncoder().encode(s);
export const fromUtf8 = (b: Uint8Array) => new TextDecoder("utf-8", { fatal: false }).decode(b);
