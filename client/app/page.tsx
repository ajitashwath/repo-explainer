"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DepthSelector from "@/components/DepthSelector";

export default function Home() {
  const [url, setUrl] = useState("");
  const [depth, setDepth] = useState("developer");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError("Paste a GitHub URL first.");
      return;
    }
    if (!/github\.com\/[^\/]+\/[^\/]+/.test(url) && !/^[^\/]+\/[^\/]+$/.test(url)) {
      setError("That doesn't look like a GitHub URL.");
      return;
    }

    setError("");
    setLoading(true);

    const params = new URLSearchParams({ url: url.trim(), depth });
    router.push(`/explain?${params.toString()}`);
  };

  return (
    <main
      style={{
        minHeight: "calc(100vh - 120px)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "4rem 1.5rem",
      }}
    >
      {/* Hero */}
      <div
        style={{
          maxWidth: "700px",
          width: "100%",
          textAlign: "center",
          marginBottom: "3rem",
        }}
      >
        <p
          style={{
            fontSize: "0.75rem",
            color: "#525252",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            marginBottom: "1.5rem",
            fontWeight: 700,
          }}
        >
          DEVELOPER TOOL
        </p>

        <h1
          style={{
            fontSize: "clamp(3.5rem, 12vw, 7rem)",
            lineHeight: 0.9,
            fontWeight: 800,
            marginBottom: "2rem",
            letterSpacing: "-0.04em",
            textTransform: "uppercase",
          }}
        >
          EXPLAIN THIS REPO
          <br />
          <span style={{
            color: "transparent",
            WebkitTextStroke: "2px #525252",
            display: "block",
            marginTop: "0.5rem"
          }}>
            LIKE I&apos;M NOT STUPID
          </span>
        </h1>

        <p
          style={{
            fontSize: "1.25rem",
            color: "#a3a3a3",
            maxWidth: "600px",
            margin: "0 auto",
            lineHeight: 1.5,
          }}
        >
          Paste a Git URL. Get a brutally honest explanation.
          <br />
          What it does. Where to start. What not to touch.
        </p>
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: "700px",
          width: "100%",
        }}
      >
        <div style={{ marginBottom: "1rem" }}>
          <label
            style={{
              display: "block",
              fontSize: "0.875rem",
              color: "#fff",
              letterSpacing: "0.1em",
              marginBottom: "0.75rem",
              fontWeight: 700,
            }}
          >
            REPOSITORY URL
          </label>
          <input
            type="text"
            className="input"
            placeholder="https://github.com/owner/repo"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setError("");
            }}
            autoFocus
          />
        </div>

        <div style={{ marginBottom: "1.5rem" }}>
          <label
            style={{
              display: "block",
              fontSize: "0.75rem",
              color: "#525252",
              letterSpacing: "0.1em",
              marginBottom: "0.5rem",
              fontWeight: 700,
            }}
          >
            EXPLANATION DEPTH
          </label>
          <DepthSelector value={depth} onChange={setDepth} />
        </div>

        {error && (
          <p
            style={{
              color: "#ef4444",
              fontSize: "0.8125rem",
              marginBottom: "1rem",
              fontWeight: 700,
            }}
          >
            → {error}
          </p>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ width: "100%" }}
        >
          {loading ? "LOADING..." : "EXPLAIN THIS REPO →"}
        </button>
      </form>

      {/* Social proof / pitch */}
      <div
        style={{
          marginTop: "4rem",
          textAlign: "center",
          maxWidth: "500px",
        }}
      >
        <hr className="divider" />
        <p
          style={{
            fontSize: "0.8125rem",
            color: "#404040",
            lineHeight: 1.8,
          }}
        >
          &quot;Bro this repo is huge, I don&apos;t know where to start&quot;
          <br />
          <span style={{ color: "#737373", fontWeight: 700 }}>
            — Every developer, at least once a week
          </span>
        </p>
      </div>

      {/* Features grid */}
      <div
        style={{
          marginTop: "4rem",
          maxWidth: "600px",
          width: "100%",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1px",
          background: "#262626",
          border: "1px solid #262626",
        }}
      >
        {[
          { title: "NO LOGIN", desc: "Preview is free. No sign-up wall." },
          { title: "NO FLUFF", desc: "Every word earns its place." },
          { title: "FAST", desc: "Streaming output. No loading spinners." },
          { title: "HONEST", desc: "If the code is messy, we'll say that." },
        ].map((f) => (
          <div
            key={f.title}
            style={{
              padding: "1.5rem",
              background: "#000",
            }}
          >
            <h3
              style={{
                fontSize: "0.75rem",
                letterSpacing: "0.1em",
                marginBottom: "0.5rem",
              }}
            >
              {f.title}
            </h3>
            <p style={{ fontSize: "0.8125rem", color: "#525252" }}>
              {f.desc}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
