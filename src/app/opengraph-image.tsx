import { ImageResponse } from "next/og";
import type { CSSProperties } from "react";

export const alt = "Salsa20 va ChaCha20 — ishlash prinsipi va xavfsizlik tahlili";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ROLES = "cccckkkkkkkkpnnn";
const CELL: Record<string, CSSProperties> = {
  c: { background: "#f3f2ee", border: "2px solid #f3f2ee" },
  k: { background: "#b93a121a", border: "2px solid #b93a124d" },
  n: { background: "#ffffff", border: "2px dashed #11111173" },
  p: { background: "#ffffff", border: "2px solid #111111b3" },
};

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#fafaf7", color: "#111111", padding: 80, fontFamily: "serif" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 22, color: "#b93a12", letterSpacing: 3, fontFamily: "monospace" }}>STREAM.LAB · KRIPTOGRAFIYA</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, lineHeight: 1.05 }}>Salsa20 va ChaCha20</div>
            <div style={{ fontSize: 30, marginTop: 24, color: "#6b6b66", maxWidth: 560, fontFamily: "sans-serif" }}>
              Ishlash prinsipi, xavfsizlik tahlili va nonce takrorlanishi laboratoriyasi
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 20, color: "#6b6b66", fontFamily: "monospace" }}>RFC 8439 · ARX · 20 raund · 256 bit</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", width: 360, gap: 10, alignContent: "center" }}>
          {ROLES.split("").map((r, i) => <div key={i} style={{ width: 80, height: 56, borderRadius: 8, ...CELL[r] }} />)}
        </div>
      </div>
    ),
    size,
  );
}
