import { NextRequest, NextResponse } from "next/server";
import { markAttendance } from "@/lib/sheets";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, year, month, dateKey } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ error: "Name is required." }, { status: 400 });
    }
    if (!phone || typeof phone !== "string" || !phone.trim()) {
      return NextResponse.json({ error: "Phone number is required." }, { status: 400 });
    }
    if (typeof year !== "number" || typeof month !== "number" || !dateKey) {
      return NextResponse.json({ error: "Missing date information." }, { status: 400 });
    }

    await markAttendance({
      name: name.trim(),
      phone: phone.trim(),
      year,
      month,
      dateKey,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Failed to mark attendance:", err);
    return NextResponse.json(
      { error: "Something went wrong saving your attendance. Please try again." },
      { status: 500 }
    );
  }
}
