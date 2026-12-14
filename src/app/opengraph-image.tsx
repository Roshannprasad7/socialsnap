import { ImageResponse } from "next/og";

export const alt = "SocialSnap — All-in-One Social Media Downloader";
export const size = {
  width: 1200,
  height: 630,
};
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
          padding: "56px 64px",
          background:
            "linear-gradient(135deg, #09090b 0%, #052e2b 55%, #0f172a 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "16px",
                background: "linear-gradient(135deg, #10b981, #14b8a6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 800,
              }}
            >
              S
            </div>
            <div style={{ fontSize: "34px", fontWeight: 800, letterSpacing: "-0.02em" }}>
              SocialSnap
            </div>
          </div>

          <div
            style={{
              padding: "10px 20px",
              borderRadius: "999px",
              border: "1px solid rgba(16, 185, 129, 0.45)",
              background: "rgba(16, 185, 129, 0.14)",
              color: "#6ee7b7",
              fontSize: "20px",
              fontWeight: 600,
            }}
          >
            socialsnap.online
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
            }}
          >
            All-in-One Social Media &amp; Video Downloader
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#d4d4d8",
              lineHeight: 1.4,
            }}
          >
            8K/4K YouTube &amp; Shorts Cutter • TikTok • Instagram • Twitter/X • Reddit Audio Merge • Pinterest GIFs • Threads • Dailymotion • Mega
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            fontSize: "20px",
            color: "#a7f3d0",
          }}
        >
          <span>AES-256-GCM Encrypted Tokens</span>
          <span>•</span>
          <span>Light &amp; Dark Mode</span>
          <span>•</span>
          <span>Stark Project</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
