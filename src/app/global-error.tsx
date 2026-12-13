"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="bn">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f6f1e7",
          color: "#1b1a16",
          fontFamily: "Georgia, 'Times New Roman', serif",
          padding: "2rem",
        }}
      >
        <main style={{ maxWidth: "34rem" }}>
          <p style={{ fontSize: "0.7rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "#7f7869" }}>
            Azizur Rahman Khan Asad
          </p>
          <h1 style={{ marginTop: "1rem", fontSize: "2rem", fontWeight: 400, lineHeight: 1.2 }}>
            Something went wrong / কিছু একটা ভুল হয়েছে
          </h1>
          <p style={{ marginTop: "1rem", lineHeight: 1.8, color: "#4a463c" }}>
            Please try again. অনুগ্রহ করে আবার চেষ্টা করুন।
          </p>
          {error.digest ? (
            <p style={{ marginTop: "0.75rem", fontSize: "0.7rem", color: "#7f7869" }}>Ref: {error.digest}</p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.75rem",
              border: "1px solid #1b1a16",
              background: "#1b1a16",
              color: "#f6f1e7",
              padding: "0.8rem 1.4rem",
              fontSize: "0.8rem",
              letterSpacing: "0.06em",
              cursor: "pointer",
            }}
          >
            Try again / আবার চেষ্টা করুন
          </button>
        </main>
      </body>
    </html>
  );
}
