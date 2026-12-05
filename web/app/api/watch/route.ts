import { NextRequest, NextResponse } from "next/server";
import { createWatch } from "@/lib/db";

export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, checkin, checkout, min_nights, dog_friendly, regions } = body;

    // Validation
    if (!email || !checkin || !checkout) {
      return NextResponse.json(
        { error: "email, checkin, and checkout are required" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    if (new Date(checkin) >= new Date(checkout)) {
      return NextResponse.json(
        { error: "checkout must be after checkin" },
        { status: 400 }
      );
    }

    // Get D1 binding from Cloudflare context
    // @ts-expect-error CF env
    const db: D1Database | undefined = req.env?.DB;

    const success = await createWatch(
      {
        email,
        checkin,
        checkout,
        min_nights: Number(min_nights) || 2,
        dog_friendly: Boolean(dog_friendly),
        regions: regions || "",
        created_at: new Date().toISOString(),
      },
      db
    );

    if (!success && db) {
      return NextResponse.json(
        { error: "Failed to save watch alert" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, message: "Watch alert created" });
  } catch (err) {
    console.error("Watch API error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
