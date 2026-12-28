import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { estimate } from "@/lib/cloudwise";
const schema = z.object({ name: z.string().min(1).max(80), rps: z.array(z.number().min(0).max(100000)).length(24), storageGb: z.number().min(0), transferGb: z.number().min(0), osControl: z.boolean(), staysOnCampus: z.boolean(), dataOnCampus: z.boolean() });
function db() { const url = process.env.SUPABASE_URL; const key = process.env.SUPABASE_ANON_KEY; if (!url || !key) return null; return createClient(url, key, { auth: { persistSession: false } }); }
export async function POST(request: Request) {
  const client = db(); if (!client) return NextResponse.json({ error: "Scenario database is not configured. Add SUPABASE_URL and SUPABASE_ANON_KEY." }, { status: 503 });
  try { const workload = schema.parse(await request.json()); const result = estimate(workload); const { data, error } = await client.from("scenarios").insert({ name: workload.name, workload, result }).select("id").single();
    if (error) throw error; return NextResponse.json({ id: data.id, url: `/scenario/${data.id}`, result }); }
  catch (error) { return NextResponse.json({ error: "Could not save scenario", details: error instanceof Error ? error.message : undefined }, { status: 400 }); }
}
export async function GET(request: Request) {
  const client = db(); if (!client) return NextResponse.json({ error: "Scenario database is not configured." }, { status: 503 });
  const id = new URL(request.url).searchParams.get("id"); if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });
  const { data, error } = await client.from("scenarios").select("id,name,workload,result,created_at").eq("id", id).single();
  if (error || !data) return NextResponse.json({ error: "Scenario not found" }, { status: 404 }); return NextResponse.json(data);
}
