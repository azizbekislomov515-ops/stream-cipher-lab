// Ishga tushirish: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { createCipheriv, randomBytes as nodeRandom } from "node:crypto";
import { block, xorStream, fromHex, toHex, utf8, fromUtf8, diffusionCurve } from "./ciphers.ts";
import { xor, recoverWithKnownPlaintext, cribDrag, bitFlip, collisionProbability } from "./attacks.ts";

const key0to31 = Uint8Array.from({ length: 32 }, (_, i) => i);

test("ChaCha20 blok — RFC 8439 §2.3.2", () => {
  const out = block("chacha20", key0to31, fromHex("000000090000004a00000000"), 1);
  assert.equal(
    toHex(out),
    "10f1e7e4d13b5915500fdd1fa32071c4c7d1f4c733c068030422aa9ac3d46c4e" +
      "d2826446079faa0914c2d705d98b02a2b5129cd1de164eb9cbd083e8a2503c4e",
  );
});

test("ChaCha20 shifrlash — RFC 8439 §2.4.2 (boshlanishi)", () => {
  const p = utf8("Ladies and Gentlemen of the class of '99: If I could offer you only one tip for the future, sunscreen would be it.");
  const c = xorStream("chacha20", key0to31, fromHex("000000000000004a00000000"), p, 1);
  assert.equal(toHex(c).slice(0, 64), "6e2e359a2568f98041ba0728dd0d6981e97e7aec1d4360c20a27afccfd9fae0b");
});

test("ChaCha20 OpenSSL (node:crypto) bilan mos", () => {
  for (let i = 0; i < 20; i++) {
    const key = new Uint8Array(nodeRandom(32));
    const nonce = new Uint8Array(nodeRandom(12));
    const data = new Uint8Array(nodeRandom(1 + i * 37));
    const iv = Buffer.concat([Buffer.from([i, 0, 0, 0]), nonce]); // 4 bayt LE hisoblagich + 12 bayt nonce
    const ref = createCipheriv("chacha20", key, iv).update(data);
    assert.equal(toHex(xorStream("chacha20", key, nonce, data, i)), ref.toString("hex"));
  }
});

test("Salsa20 — ECRYPT 256-bit, set 1, vector 0", () => {
  const key = new Uint8Array(32);
  key[0] = 0x80;
  assert.equal(
    toHex(block("salsa20", key, new Uint8Array(8), 0)).toUpperCase(),
    "E3BE8FDD8BECA2E3EA8EF9475B29A6E7003951E1097A5C38D23B7A5FAD9F6844" +
      "B22C97559E2723C7CBBD3FE4FC8D9A0744652A83E72A9C461876AF4D7EF1A117",
  );
});

test("Shifrlash ↔ deshifrlash qaytariladi", () => {
  for (const c of ["salsa20", "chacha20"] as const) {
    const key = new Uint8Array(nodeRandom(32));
    const nonce = new Uint8Array(nodeRandom(c === "salsa20" ? 8 : 12));
    const msg = utf8("Salom, dunyo! Oqimli shifr — ".repeat(9));
    assert.equal(fromUtf8(xorStream(c, key, nonce, xorStream(c, key, nonce, msg))), fromUtf8(msg));
  }
});

test("Nonce qayta ishlatilsa: C1⊕C2 = P1⊕P2 va P2 tiklanadi", () => {
  const key = new Uint8Array(nodeRandom(32));
  const nonce = new Uint8Array(nodeRandom(12));
  const p1 = utf8("Hisobot: server parol yangilandi soat 09:00 da");
  const p2 = utf8("Maxfiy: ertangi imtihon savollari ilovada berilgan");
  const c1 = xorStream("chacha20", key, nonce, p1);
  const c2 = xorStream("chacha20", key, nonce, p2);
  assert.deepEqual(xor(c1, c2), xor(p1, p2));
  assert.equal(fromUtf8(recoverWithKnownPlaintext(c1, p1, c2)), fromUtf8(p2.subarray(0, p1.length)));
  const top = cribDrag(xor(c1, c2), utf8("Maxfiy"))[0];
  assert.deepEqual([top.pos, top.text], [0, "Hisobo"]);

  // Turli nonce bilan hujum ishlamaydi
  const c2b = xorStream("chacha20", key, new Uint8Array(nodeRandom(12)), p2);
  assert.notEqual(fromUtf8(recoverWithKnownPlaintext(c1, p1, c2b)), fromUtf8(p2.subarray(0, p1.length)));
});

test("Bit-flipping: kalitsiz matnni o'zgartirish", () => {
  const key = new Uint8Array(nodeRandom(32));
  const nonce = new Uint8Array(nodeRandom(8));
  const c = xorStream("salsa20", key, nonce, utf8("TO'LOV: 0100 USD -> ALI"));
  const forged = bitFlip(c, 8, utf8("0100"), utf8("9900"));
  assert.equal(fromUtf8(xorStream("salsa20", key, nonce, forged)), "TO'LOV: 9900 USD -> ALI");
});

test("Diffuziya: 20 raunddan keyin ≈ 50%", () => {
  for (const c of ["salsa20", "chacha20"] as const) {
    const d = diffusionCurve(c, 20, 32);
    assert.ok(d[0] < 0.01 && Math.abs(d[20] - 0.5) < 0.03, `${c}: ${d[0]} → ${d[20]}`);
  }
});

test("Tug'ilgan kun chegarasi", () => {
  assert.ok(Math.abs(collisionProbability(2 ** 32, 64) - 0.3935) < 1e-3);
  assert.ok(collisionProbability(2 ** 20, 96) < 1e-15);
});
