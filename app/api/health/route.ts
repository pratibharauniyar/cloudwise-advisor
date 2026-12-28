import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function GET() {
  return NextResponse.json({ status: "ok", app: "CloudWise", problem: 2, timestamp: new Date().toISOString() });
}
