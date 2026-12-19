import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

// Share images (the preview when a page is posted to Instagram, iMessage,
// WhatsApp, X…): the cypher photo, the move or article name in Anton, and the
// BreakBook lockup. Built once per page and cached.

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

const YELLOW = "#facc15";

const assets = Promise.all([
  readFile(path.join(process.cwd(), "assets", "Anton-Regular.ttf")),
  readFile(path.join(process.cwd(), "public", "images", "cypher-hero.jpg"), "base64"),
]);

export async function shareImage({ eyebrow, title, detail }: { eyebrow: string; title: string; detail?: string }) {
  const [anton, photo] = await assets;
  if (detail && detail.length > 130) detail = `${detail.slice(0, 127).replace(/\s+\S*$/, "")}…`;
  const size = title.length > 22 ? 96 : title.length > 14 ? 120 : 150;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0a0a0a", color: "white", position: "relative", fontFamily: "Anton" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
        <img src={`data:image/jpeg;base64,${photo}`} alt="" width={1200} height={630} style={{ position: "absolute", inset: 0, width: 1200, height: 630, objectFit: "cover", opacity: 0.35, filter: "grayscale(1)" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", background: "linear-gradient(90deg, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.6) 60%, rgba(10,10,10,0.3) 100%)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "60px 72px", width: "100%", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 44, letterSpacing: 1, textTransform: "uppercase" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 56, height: 56, borderRadius: 28, background: YELLOW }}>
              <svg width="30" height="30" viewBox="0 0 26 26" fill="none" stroke="#0a0a0a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4.33 5.42h11.92a5.42 5.42 0 0 1 0 10.83H4.33z" />
                <path d="M4.33 16.25h14.09" />
              </svg>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              Break<span style={{ background: YELLOW, color: "#0a0a0a", padding: "0 6px" }}>Book</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 34, color: YELLOW, letterSpacing: 4, textTransform: "uppercase" }}>{eyebrow}</div>
            <div style={{ fontSize: size, lineHeight: 1, textTransform: "uppercase", marginTop: 12, maxWidth: 1050 }}>{title}</div>
            {detail && <div style={{ fontSize: 34, color: "rgba(255,255,255,0.7)", marginTop: 22, maxWidth: 1000, letterSpacing: 1 }}>{detail}</div>}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Anton", data: anton, style: "normal", weight: 400 }] },
  );
}
