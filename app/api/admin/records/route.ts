import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { getAllRecords } from "@/lib/sheets";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  try {
    const records = await getAllRecords();
    return NextResponse.json({ records });
  } catch (err) {
    console.error("Failed to load records:", err);
    return NextResponse.json(
      { error: "Could not load attendance records." },
      { status: 500 }
    );
  }
}
