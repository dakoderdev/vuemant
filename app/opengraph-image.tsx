import { ImageResponse } from "next/og";

export const alt = "Vuement: luxury lighting that tells a story";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Shown when the site is shared. Uses the hero's colours and its lower-left type. */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 72,
          color: "#1a0c05",
          background: "linear-gradient(90deg, #b5763c, #ffe0b5)",
        }}
      >
        <div style={{ fontSize: 144, letterSpacing: "-0.05em", lineHeight: 1 }}>Vuement</div>
        <div style={{ fontSize: 40, marginTop: 24 }}>Luxury lighting that tells a story.</div>
      </div>
    ),
    size,
  );
}
