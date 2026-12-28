import { NextResponse } from "next/server";
import { z } from "zod";
import { estimate } from "@/lib/cloudwise";
const schema = z.object({ name: z.string().min(1).max(80), rps: z.array(z.number().min(0).max(100000)).length(24), storageGb: z.number().min(0).max(1000000), transferGb: z.number().min(0).max(1000000), osControl: z.boolean(), staysOnCampus: z.boolean(), dataOnCampus: z.boolean() });
export async function POST(request: Request) {
  try { const workload = schema.parse(await request.json()); return NextResponse.json({ workload, ...estimate(workload) }); }
  catch (error) { return NextResponse.json({ error: "Invalid workload", details: error instanceof z.ZodError ? error.issues : undefined }, { status: 400 }); }
}
