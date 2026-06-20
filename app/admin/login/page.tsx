"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";

const CHURCH_NAME = process.env.NEXT_PUBLIC_CHURCH_NAME || "Our Church";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setError(null);
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (signInError) {
      setError("Incorrect email or password.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ width: "100%", maxWidth: 380 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "linear-gradient(135deg, var(--blue-deep), var(--blue))",
              border: "2px solid var(--gold)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 14px",
            }}
          >
            <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, color: "#fff", fontSize: 20 }}>
              {CHURCH_NAME.split(" ").map((w) => w[0]).slice(0, 2).join("")}
            </span>
          </div>
          <div style={{ fontSize: 12, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--blue)", fontWeight: 600 }}>
            {CHURCH_NAME}
          </div>
          <h1 style={{ fontWeight: 600, fontSize: 26, margin: "6px 0 0", color: "var(--blue-deep)" }}>
            Admin Sign In
          </h1>
        </div>

        <div
          style={{
            background: "var(--white)",
            border: "1px solid var(--line)",
            borderRadius: 14,
            padding: "24px 22px",
            boxShadow: "0 1px 2px rgba(27,58,107,0.04), 0 8px 24px rgba(27,58,107,0.06)",
          }}
        >
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              style={inputStyle}
            />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              style={inputStyle}
            />
          </div>

          {error && (
            <div
              style={{
                marginTop: 12,
                padding: "10px 12px",
                borderRadius: 8,
                fontSize: 13.5,
                background: "var(--brick-soft)",
                color: "var(--brick)",
                border: "1px solid rgba(181,71,61,0.22)",
              }}
            >
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            style={{
              width: "100%",
              padding: 13,
              marginTop: 16,
              background: loading ? "#A9BEDA" : "var(--blue-deep)",
              color: "#fff",
              border: "none",
              borderRadius: 9,
              fontSize: 15,
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>
        </div>

        <div style={{ textAlign: "center", marginTop: 18 }}>
          <a href="/" style={{ fontSize: 12.5, color: "var(--ink-soft)", textDecoration: "underline" }}>
            ← Back to attendance form
          </a>
        </div>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  color: "var(--ink-soft)",
  marginBottom: 7,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "11px 13px",
  fontSize: 15,
  border: "1.5px solid var(--line)",
  borderRadius: 9,
  background: "var(--paper)",
  color: "var(--ink)",
  outline: "none",
};
