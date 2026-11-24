import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "K-unirank — 2026 전국 대학 입결 · 수시·정시 순위";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "68px 76px",
          background: "linear-gradient(135deg, #f8fbff 0%, #eaf2ff 55%, #dbeafe 100%)",
          color: "#0f172a",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "18px",
              background: "#3182F6",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "38px",
              fontWeight: 800,
              boxShadow: "0 10px 24px rgba(49, 130, 246, 0.32)",
            }}
          >
            K
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "34px", fontWeight: 800, letterSpacing: "-0.02em", color: "#0f172a" }}>
              K-unirank
            </span>
            <span style={{ fontSize: "18px", fontWeight: 600, color: "#3182F6" }}>
              k-unirank.com
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "8px 18px",
              borderRadius: "999px",
              background: "#3182F6",
              color: "#ffffff",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            2026 OFFICIAL ADMISSIONS DATA
          </div>
          <div style={{ fontSize: "62px", fontWeight: 800, lineHeight: 1.15, letterSpacing: "-0.03em" }}>
            2026 Korean University
            <br />
            Admissions &amp; Rankings
          </div>
          <div style={{ fontSize: "26px", fontWeight: 500, color: "#475569" }}>
            363 Universities · 54,000+ Official Cutoffs · SUSI &amp; JEONGSI · Elo Preference
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px" }}>
          {["363 Universities", "2026 SUSI / JEONGSI", "Official PDF Guides", "EN / JA / ZH"].map((tag) => (
            <div
              key={tag}
              style={{
                padding: "10px 20px",
                borderRadius: "12px",
                background: "rgba(255,255,255,0.88)",
                border: "1px solid rgba(49,130,246,0.22)",
                fontSize: "20px",
                fontWeight: 700,
                color: "#1e3a8a",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
