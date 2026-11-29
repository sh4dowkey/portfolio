"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          backgroundColor: "#0A0A0B",
          color: "#F4F2EE",
          fontFamily: "system-ui, -apple-system, sans-serif",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: "ui-monospace, monospace",
            fontSize: "0.75rem",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#C85A32",
            margin: 0,
          }}
        >
          SYSTEM INTERRUPTION
        </p>
        <h1
          style={{
            fontSize: "clamp(2.25rem, 6vw, 4rem)",
            fontWeight: 700,
            letterSpacing: "-0.04em",
            margin: "1rem 0 0.75rem",
          }}
        >
          Portfolio Unavailable
        </h1>
        <p
          style={{
            maxWidth: "42ch",
            fontSize: "0.95rem",
            lineHeight: 1.6,
            color: "#9BA0AA",
            margin: 0,
          }}
        >
          A root-level rendering error occurred. Reload to reinitialize the
          application.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          style={{
            marginTop: "2rem",
            padding: "0.75rem 1.75rem",
            backgroundColor: "#121316",
            color: "#F4F2EE",
            border: "1px solid rgba(244, 242, 238, 0.2)",
            fontFamily: "ui-monospace, monospace",
            fontSize: "0.75rem",
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            cursor: "pointer",
          }}
        >
          RELOAD
        </button>
      </body>
    </html>
  );
}
