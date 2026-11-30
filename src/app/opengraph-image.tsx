import { ImageResponse } from "next/og";

export const alt = "Salsa20 va ChaCha20 — ishlash prinsipi va xavfsizlik tahlili";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ROLES = "cccckkkkkkkkpnnn";
const COLOR: Record<string, string> = { c: "#a78bfa", k: "#fbbf24", n: "#22d3ee", p: "#34d399" };

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "radial-gradient(circle at 75% 20%, #0f2a1c, #07090d 60%)", color: "#d7dde5", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#4ade80", letterSpacing: 2 }}>stream.lab · KRIPTOGRAFIYA</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 64, fontWeight: 700, color: "#fff", lineHeight: 1.1 }}>Salsa20 va ChaCha20</div>
            <div style={{ fontSize: 30, marginTop: 20, color: "#8b95a3", maxWidth: 600 }}>Ishlash prinsipi, xavfsizlik tahlili va nonce takrorlanishi laboratoriyasi</div>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#8b95a3" }}>RFC 8439 · ARX · 20 raund · 256-bit kalit</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", width: 380, gap: 10, alignContent: "center" }}>
          {ROLES.split("").map((r, i) => (
            <div key={i} style={{ width: 85, height: 60, borderRadius: 10, border: `2px solid ${COLOR[r]}`, background: `${COLOR[r]}22` }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
