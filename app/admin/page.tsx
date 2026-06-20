"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import {
  fmtDate,
  monthLabel,
  getSundaysOfMonth,
  monthKey,
  dateKey,
} from "@/lib/dates";

const CHURCH_NAME = process.env.NEXT_PUBLIC_CHURCH_NAME || "CCC Ifeoluwa Parish";

type AttendanceRecord = {
  rowIndex: number;
  name: string;
  phone: string;
  year: number;
  month: number;
  weeks: { [key: string]: boolean };
};

export default function AdminDashboard() {
  const router = useRouter();
  const now = new Date();

  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [signingOut, setSigningOut] = useState(false);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/records");
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not load records.");
      } else {
        setRecords(data.records || []);
      }
    } catch {
      setError("Could not load records. Check your connection and try again.");
    }
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  async function handleSignOut() {
    setSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  const sundays = getSundaysOfMonth(viewYear, viewMonth);
  const mk = monthKey(viewYear, viewMonth);
  const monthRecords = records
    .filter((r) => r.year === viewYear && r.month === viewMonth)
    .sort((a, b) => a.name.localeCompare(b.name));

  const weekCounts = sundays.map(
    (d) => monthRecords.filter((r) => r.weeks && r.weeks[dateKey(d)]).length
  );

  function goPrev() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((v) => v - 1);
    } else {
      setViewMonth((v) => v - 1);
    }
  }
  function goNext() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((v) => v + 1);
    } else {
      setViewMonth((v) => v + 1);
    }
  }

  function exportCsv() {
    const headers = ["Name", "Phone", ...sundays.map((d, i) => `Week ${i + 1} (${fmtDate(d)})`)];
    const rows = monthRecords.map((r) => {
      const cells = sundays.map((d) => (r.weeks && r.weeks[dateKey(d)] ? "Present" : ""));
      return [r.name, r.phone, ...cells];
    });
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance_${mk}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div style={{ minHeight: "100vh", padding: "32px 16px 64px" }}>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              background: "linear-gradient(135deg, var(--blue-deep), var(--blue))",
              border: "2px solid var(--gold)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 14px",
            }}
          >
            <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, color: "#fff", fontSize: 18 }}>
              {CHURCH_NAME.split(" ").map((w) => w[0]).slice(0, 2).join("")}
            </span>
          </div>
          <div style={{ fontSize: 12, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--blue)", fontWeight: 600 }}>
            {CHURCH_NAME} · Admin
          </div>
          <h1 style={{ fontWeight: 600, fontSize: 32, margin: "6px 0 4px", color: "var(--blue-deep)" }}>
            Attendance Records
          </h1>
          <div style={{ fontSize: 14, color: "var(--ink-soft)" }}>
            {monthRecords.length} member{monthRecords.length === 1 ? "" : "s"} recorded this month
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, gap: 10, flexWrap: "wrap" }}>
          <div style={{ display: "flex", gap: 8 }}>
            <a
              href="/"
              style={{
                background: "none",
                border: "1.5px solid var(--line)",
                borderRadius: 8,
                padding: "8px 14px",
                fontSize: 13,
                fontWeight: 600,
                color: "var(--ink-soft)",
                textDecoration: "none",
                display: "inline-block",
              }}
            >
              ← Attendance form
            </a>
            <button onClick={handleSignOut} disabled={signingOut} style={signOutBtnStyle}>
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: "var(--white)", border: "1px solid var(--line)", borderRadius: 9, padding: "6px 10px" }}>
            <button onClick={goPrev} style={navArrowStyle}>‹</button>
            <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 600, fontSize: 14, minWidth: 110, textAlign: "center" }}>
              {monthLabel(viewYear, viewMonth)}
            </span>
            <button onClick={goNext} style={navArrowStyle}>›</button>
          </div>
        </div>

        {error && (
          <div
            style={{
              padding: "12px 14px",
              borderRadius: 9,
              fontSize: 14,
              marginBottom: 18,
              background: "var(--brick-soft)",
              color: "var(--brick)",
              border: "1px solid rgba(181,71,61,0.22)",
            }}
          >
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: 50, color: "var(--ink-soft)", fontSize: 14 }}>
            Loading attendance records…
          </div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginBottom: 18 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} style={{ background: "var(--white)", border: "1px solid var(--line)", borderRadius: 10, padding: "10px 4px", textAlign: "center" }}>
                  <div style={{ fontFamily: "'Fraunces', serif", fontSize: 20, fontWeight: 700, color: "var(--blue)" }}>
                    {i < sundays.length ? weekCounts[i] : "—"}
                  </div>
                  <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--ink-soft)", marginTop: 2 }}>
                    {i < sundays.length ? fmtDate(sundays[i]) : "—"}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 18 }}>
              <button onClick={exportCsv} disabled={monthRecords.length === 0} style={exportBtnStyle(monthRecords.length === 0)}>
                Export CSV
              </button>
            </div>

            {monthRecords.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--ink-soft)" }}>
                <div style={{ fontFamily: "'Fraunces', serif", fontSize: 18, color: "var(--ink)", marginBottom: 6 }}>
                  No attendance marked yet
                </div>
                <div>Share the link with your group — entries for {monthLabel(viewYear, viewMonth)} will appear here.</div>
              </div>
            ) : (
              <div style={{ background: "var(--white)", border: "1px solid var(--line)", borderRadius: 14, overflow: "hidden" }}>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                    <thead>
                      <tr>
                        <th style={thStyle}>Name</th>
                        <th style={thStyle}>Phone</th>
                        {sundays.map((d, i) => (
                          <th key={i} style={{ ...thStyle, textAlign: "center" }}>
                            Wk {i + 1}<br />{fmtDate(d)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {monthRecords.map((r, ri) => (
                        <tr key={ri}>
                          <td style={{ ...tdStyle, fontWeight: 600 }}>{r.name}</td>
                          <td style={{ ...tdStyle, color: "var(--ink-soft)", fontSize: 12.5 }}>
                            <a href={`tel:${r.phone}`} style={{ color: "var(--blue)", textDecoration: "none" }}>
                              {r.phone}
                            </a>
                          </td>
                          {sundays.map((d, i) => {
                            const present = r.weeks && r.weeks[dateKey(d)];
                            return (
                              <td key={i} style={{ ...tdStyle, textAlign: "center" }}>
                                <span
                                  style={{
                                    display: "inline-block",
                                    width: 20,
                                    height: 20,
                                    borderRadius: "50%",
                                    lineHeight: "20px",
                                    fontSize: 12,
                                    background: present ? "var(--blue)" : "var(--blue-soft)",
                                    color: present ? "#fff" : "transparent",
                                  }}
                                >
                                  {present ? "✓" : "·"}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

const navArrowStyle: React.CSSProperties = {
  background: "var(--blue-soft)",
  border: "none",
  borderRadius: 6,
  width: 28,
  height: 28,
  cursor: "pointer",
  fontSize: 14,
  color: "var(--blue-deep)",
};

const signOutBtnStyle: React.CSSProperties = {
  background: "none",
  border: "1.5px solid var(--line)",
  borderRadius: 8,
  padding: "8px 14px",
  fontSize: 13,
  fontWeight: 600,
  color: "var(--brick)",
  cursor: "pointer",
};

function exportBtnStyle(disabled: boolean): React.CSSProperties {
  return {
    background: disabled ? "#A9BEDA" : "var(--blue-deep)",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    padding: "8px 14px",
    fontSize: 13,
    fontWeight: 600,
    cursor: disabled ? "not-allowed" : "pointer",
  };
}

const thStyle: React.CSSProperties = {
  background: "var(--blue-soft)",
  textAlign: "left",
  padding: "10px 10px",
  fontSize: 11,
  textTransform: "uppercase",
  letterSpacing: "0.03em",
  color: "var(--ink-soft)",
  borderBottom: "1px solid var(--line)",
  whiteSpace: "nowrap",
};

const tdStyle: React.CSSProperties = {
  padding: "10px 10px",
  borderBottom: "1px solid var(--blue-soft)",
  verticalAlign: "middle",
};
