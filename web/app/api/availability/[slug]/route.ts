import { NextRequest, NextResponse } from "next/server";
import { getAvailability } from "@/lib/db";

export const runtime = "edge";

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  // @ts-expect-error CF env
  const db: D1Database | undefined = req.env?.DB;
  const { slug } = await params;
  const records = await getAvailability(slug, db);
  return NextResponse.json(records);
}
