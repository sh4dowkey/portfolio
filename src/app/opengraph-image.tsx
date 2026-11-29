import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          background: "#0A0A0B",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            color: "#F4F2EE",
            fontSize: 84,
            fontWeight: 700,
            letterSpacing: "-0.04em",
          }}
        >
          PORTFOLIO
        </div>
        <div
          style={{
            width: 140,
            height: 1,
            background: "rgba(244, 242, 238, 0.28)",
            marginTop: 28,
          }}
        />
      </div>
    ),
    { ...size }
  );
}
