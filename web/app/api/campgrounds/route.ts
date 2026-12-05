import { NextRequest, NextResponse } from "next/server";
import { getCampgrounds } from "@/lib/db";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  // @ts-expect-error CF env
  const db: D1Database | undefined = req.env?.DB;
  const campgrounds = await getCampgrounds(db);
  return NextResponse.json(campgrounds);
}
