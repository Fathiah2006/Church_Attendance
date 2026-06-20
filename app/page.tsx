"use client";

import { useState } from "react";
import {
  fmtDate,
  getSundaysOfMonth,
  dateKey,
  MONTH_NAMES_SHORT,
} from "@/lib/dates";

const CHURCH_NAME = process.env.NEXT_PUBLIC_CHURCH_NAME || "Our Church";

export default function MemberFormPage() {
  const now = new Date();
  const currentYear = now.getFullYear();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [formMonth, setFormMonth] = useState(now.getMonth());
  const [selectedWeekIdx, setSelectedWeekIdx] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const sundays = getSundaysOfMonth(currentYear, formMonth);

  async function handleSubmit() {
    setStatusMsg(null);
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setStatusMsg({ type: "err", text: "Please enter your full name." });
      return;
    }
    if (!trimmedPhone) {
      setStatusMsg({ type: "err", text: "Please enter your phone number." });
      return;
    }
    if (selectedWeekIdx === null) {
      setStatusMsg({ type: "err", text: "Please select which Sunday you attended." });
      return;
    }

    const chosenDate = sundays[selectedWeekIdx];
    setSubmitting(true);

    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          phone: trimmedPhone,
          year: currentYear,
          month: formMonth,
          dateKey: dateKey(chosenDate),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatusMsg({ type: "err", text: data.error || "Something went wrong. Please try again." });
      } else {
        setStatusMsg({
          type: "ok",
          text: `Thank you, ${trimmedName.split(" ")[0]}! Marked present for ${fmtDate(chosenDate)}, ${currentYear}.`,
        });
        setSelectedWeekIdx(null);
      }
    } catch {
      setStatusMsg({ type: "err", text: "Something went wrong saving your attendance. Please try again." });
    }

    setSubmitting(false);
  }

  return (
    <div style={{ minHeight: "100vh", padding: "32px 16px 64px" }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <Logo />
          <div style={{ fontSize: 12, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--blue)", fontWeight: 600 }}>
            {CHURCH_NAME} · {currentYear}
          </div>
          <h1 style={{ fontWeight: 600, fontSize: 34, margin: "6px 0 4px", letterSpacing: "-0.01em", color: "var(--blue-deep)" }}>
            Sunday Attendance
          </h1>
          <div style={{ fontSize: 14, color: "var(--ink-soft)" }}>
            Mark your attendance for the Sunday you attended
          </div>
          <div
            style={{
              height: 3,
              margin: "18px auto 0",
              maxWidth: 220,
              borderRadius: 3,
              background:
                "linear-gradient(90deg, transparent, var(--gold) 15%, var(--blue) 50%, var(--gold) 85%, transparent)",
            }}
          />
        </div>

        <div
          style={{
            background: "var(--white)",
            border: "1px solid var(--line)",
            borderRadius: 14,
            padding: "28px 24px",
            boxShadow: "0 1px 2px rgba(27,58,107,0.04), 0 8px 24px rgba(27,58,107,0.06)",
          }}
        >
          <Field label="Full Name">
            <input
              type="text"
              placeholder="e.g. Grace Adebayo"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle}
            />
          </Field>

          <Field label="Phone Number">
            <input
              type="tel"
              placeholder="e.g. 0803 123 4567"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={inputStyle}
            />
          </Field>

          <Field label="Month">
            <select
              value={formMonth}
              onChange={(e) => {
                setFormMonth(parseInt(e.target.value, 10));
                setSelectedWeekIdx(null);
              }}
              style={inputStyle}
            >
              {MONTH_NAMES_SHORT.map((m, i) => (
                <option key={i} value={i}>
                  {m} {currentYear}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Which Sunday are you marking?">
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(86px, 1fr))", gap: 8 }}>
              {sundays.map((d, i) => {
                const isFuture = d > now && d.toDateString() !== now.toDateString();
                const isSelected = selectedWeekIdx === i;
                return (
                  <div
                    key={i}
                    onClick={() => !isFuture && setSelectedWeekIdx(i)}
                    style={{
                      border: "1.5px solid var(--line)",
                      background: isSelected ? "var(--blue-deep)" : "var(--paper)",
                      borderColor: isSelected ? "var(--blue-deep-dark)" : "var(--line)",
                      borderRadius: 10,
                      padding: "10px 6px",
                      textAlign: "center",
                      cursor: isFuture ? "not-allowed" : "pointer",
                      opacity: isFuture ? 0.45 : 1,
                      userSelect: "none",
                      transition: "all .15s ease",
                    }}
                  >
                    <span
                      style={{
                        display: "block",
                        fontFamily: "'Fraunces', serif",
                        fontWeight: 600,
                        fontSize: 13,
                        color: isSelected ? "#fff" : "var(--ink-soft)",
                      }}
                    >
                      Wk {i + 1}
                    </span>
                    <span
                      style={{
                        display: "block",
                        fontSize: 14,
                        fontWeight: 600,
                        marginTop: 2,
                        color: isSelected ? "#fff" : "var(--ink)",
                      }}
                    >
                      {fmtDate(d)}
                    </span>
                  </div>
                );
              })}
            </div>
            <div style={{ fontSize: 12.5, color: "var(--ink-soft)", marginTop: 8, lineHeight: 1.5 }}>
              Tap the Sunday you attended. Greyed-out dates haven&apos;t happened yet.
            </div>
          </Field>

          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              width: "100%",
              padding: 14,
              marginTop: 6,
              background: submitting ? "#A9BEDA" : "var(--blue)",
              color: "#fff",
              border: "none",
              borderRadius: 10,
              fontFamily: "'Inter', sans-serif",
              fontSize: 16,
              fontWeight: 600,
              cursor: submitting ? "not-allowed" : "pointer",
            }}
          >
            {submitting ? "Saving…" : "Mark Attendance"}
          </button>

          {statusMsg && (
            <div
              style={{
                marginTop: 14,
                padding: "12px 14px",
                borderRadius: 9,
                fontSize: 14,
                textAlign: "center",
                background: statusMsg.type === "ok" ? "rgba(59,111,214,0.1)" : "var(--brick-soft)",
                color: statusMsg.type === "ok" ? "var(--blue-deep)" : "var(--brick)",
                border:
                  statusMsg.type === "ok"
                    ? "1px solid rgba(59,111,214,0.25)"
                    : "1px solid rgba(181,71,61,0.22)",
              }}
            >
              {statusMsg.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label
        style={{
          display: "block",
          fontSize: 12,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          color: "var(--ink-soft)",
          marginBottom: 7,
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  fontFamily: "'Inter', sans-serif",
  fontSize: 16,
  border: "1.5px solid var(--line)",
  borderRadius: 9,
  background: "var(--paper)",
  color: "var(--ink)",
  outline: "none",
};

function Logo() {
  const logoUrl = process.env.NEXT_PUBLIC_LOGO_URL;
  const churchName = CHURCH_NAME;
  return (
    <div
      style={{
        width: 64,
        height: 64,
        borderRadius: "50%",
        background: logoUrl
          ? `center/cover no-repeat url(${logoUrl})`
          : "linear-gradient(135deg, var(--blue-deep), var(--blue))",
        border: "2px solid var(--gold)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto 14px",
        boxShadow: "0 2px 10px rgba(27,58,107,0.18)",
      }}
    >
      {!logoUrl && (
        <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 700, color: "#fff", fontSize: 23 }}>
          {churchName
            .split(" ")
            .map((w) => w[0])
            .slice(0, 2)
            .join("")}
        </span>
      )}
    </div>
  );
}
