import { NextRequest, NextResponse } from "next/server";
import { batchAdmissions } from "@/lib/api";

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("ids") ?? "";
  const ids = raw
    .split(",")
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 16);
  if (!ids.length) {
    return NextResponse.json([]);
  }
  const items = await batchAdmissions(ids);
  return NextResponse.json(items ?? []);
}
