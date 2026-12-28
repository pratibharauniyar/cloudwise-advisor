import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { ArrowLeft, Cloud, Database } from "lucide-react";
import { GridLeak } from "@/components/ui/grid-leak";
import { type Workload } from "@/lib/cloudwise";

async function getScenario(id: string) {
  const url = process.env.SUPABASE_URL; const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const db = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await db.from("scenarios").select("id,name,workload,result,created_at").eq("id", id).single();
  return data as { id: string; name: string; workload: Workload; result: { recommendation: { serviceModel: string; deploymentModel: string; lowestCost: string }; costs: { model: string; total: number }[] }; created_at: string } | null;
}
export default async function ScenarioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const scenario = await getScenario(id);
  if (!scenario) notFound();
  return <main className="shell"><GridLeak /><header className="topbar"><a className="brand" href="/"><span className="brand-icon"><Cloud size={19} /></span> cloudwise<span className="brand-dot">.</span></a></header><section className="scenario-view"><Link href="/" className="back-link"><ArrowLeft size={14} /> Back to advisor</Link><div className="eyebrow">SHARED SCENARIO · {new Date(scenario.created_at).toLocaleDateString("en-IN")}</div><h1>{scenario.name}</h1><p className="scenario-sub">{scenario.workload.rps.length}-hour workload profile · peak {Math.max(...scenario.workload.rps)} req/s · {scenario.workload.storageGb} GB storage</p><article className="recommendation scenario-recommend"><div className="recommend-top"><span className="recommend-icon"><Database size={17} /></span><span className="recommend-tag">RECOMMENDED ARCHITECTURE</span></div><div className="recommend-choice">{scenario.result.recommendation.serviceModel}<span> × </span>{scenario.result.recommendation.deploymentModel}</div><p>Lowest modeled option: {scenario.result.recommendation.lowestCost}</p></article><h2>Monthly cost comparison</h2><div className="scenario-costs">{scenario.result.costs.map((x) => <div className="scenario-cost" key={x.model}><span>{x.model}</span><b>₹{Math.round(x.total).toLocaleString("en-IN")}</b></div>)}</div><p className="fine-print">Costs use the fictional ABES Cloud rate card and are estimates for education. They are not provider quotes.</p></section></main>;
}
