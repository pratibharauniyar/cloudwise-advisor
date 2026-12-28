export type Workload = {
  name: string; rps: number[]; storageGb: number; transferGb: number;
  osControl: boolean; staysOnCampus: boolean; dataOnCampus: boolean;
};
export type CostLine = { model: string; compute: number; storage: number; transfer: number; total: number; details: string };
export const defaultWorkload: Workload = {
  name: "Campus ERP", rps: Array.from({ length: 24 }, (_, h) => h >= 8 && h <= 17 ? (h >= 10 && h <= 14 ? 520 : 360) : h >= 18 && h <= 21 ? 160 : 45),
  storageGb: 250, transferGb: 120, osControl: false, staysOnCampus: false, dataOnCampus: false,
};
export const rateCard = { small: 4, medium: 8, large: 16, paas: 6, saas: 150, storage: 2, transfer: 5, reservedDiscount: .4, onPremCapex: 240000, onPremMonthly: 3000 };
const ceil = Math.ceil;
export function simulate(rps: number[], capacity: number, options?: { min?: number; delay?: number }) {
  const min = options?.min ?? 1; const delay = options?.delay ?? 1; let serving = min; let pending = 0; let pendingAt = -1;
  return rps.map((traffic, hour) => {
    if (pendingAt >= 0 && hour >= pendingAt) { serving = pending; pendingAt = -1; }
    const needed = Math.max(min, ceil(traffic / (capacity * .7)));
    const instances = Math.max(min, serving); const overloaded = traffic > instances * capacity * .7;
    if (needed > serving && pendingAt < 0) { pending = needed; pendingAt = hour + delay; }
    return { hour, rps: traffic, needed, instances, overloaded, provisionedCapacity: Math.max(min, needed) };
  });
}
export function estimate(w: Workload) {
  const peak = Math.max(0, ...w.rps); const iaasSim = simulate(w.rps, 100); const mediumSim = simulate(w.rps, 200); const largeSim = simulate(w.rps, 400); const paasSim = simulate(w.rps, 150);
  const totals = (hourly: ReturnType<typeof simulate>, rate: number) => hourly.reduce((sum, x) => sum + x.provisionedCapacity * rate, 0);
  const storage = w.storageGb * rateCard.storage; const transfer = w.transferGb * rateCard.transfer;
  const iaas = totals(iaasSim, rateCard.small); const reserved = iaas * (1 - rateCard.reservedDiscount);
  const medium = totals(mediumSim, rateCard.medium); const large = totals(largeSim, rateCard.large);
  const paas = totals(paasSim, rateCard.paas); const saas = rateCard.saas;
  const computeLines: CostLine[] = [
    { model: "On-demand IaaS", compute: iaas, storage, transfer, total: iaas + storage + transfer, details: "Small VM · 100 req/s · pay per instance-hour" },
    { model: "Reserved IaaS", compute: reserved, storage, transfer, total: reserved + storage + transfer, details: "Small VM · 40% discount · billed all 720 hours" },
    { model: "PaaS", compute: paas, storage, transfer, total: paas + storage + transfer, details: "PaaS instance · 150 req/s · scales by instance-hour" },
    { model: "SaaS", compute: saas, storage: 0, transfer: 0, total: saas, details: "Flat subscription · unlimited capacity" },
    { model: "On-premises", compute: rateCard.onPremMonthly, storage: 0, transfer: 0, total: rateCard.onPremMonthly, details: `₹${rateCard.onPremCapex.toLocaleString("en-IN")} upfront / 36 + ₹${rateCard.onPremMonthly.toLocaleString("en-IN")} monthly upkeep` },
  ];
  const architecture = w.dataOnCampus || w.staysOnCampus ? "Private" : w.osControl ? "Hybrid" : "Public";
  const service = w.osControl ? "IaaS" : w.dataOnCampus && !w.staysOnCampus ? "PaaS" : "SaaS";
  const reasons = [w.dataOnCampus ? "data residency favors a private deployment" : "no campus-only data constraint", w.osControl ? "operating-system control is required" : "the team can use managed infrastructure", peak > 400 ? `peak demand reaches ${peak} req/s, so elastic capacity is useful` : "the workload fits a small elastic footprint"];
  const chosen = computeLines.reduce((best, line) => line.total < best.total ? line : best);
  return { recommendation: { serviceModel: service, deploymentModel: architecture, reasons, lowestCost: chosen.model }, costs: computeLines,
    scaling: { small: iaasSim, medium: mediumSim, large: largeSim, paas: paasSim },
    metrics: { peakRps: peak, peakInstances: Math.max(...iaasSim.map(x => x.needed)), fixedPeakInstances: Math.max(1, ceil(peak / 70)), scaleUpBreaches: iaasSim.filter(x => x.overloaded).length,
      wastePercent: Math.max(0, (Math.max(1, ceil(peak / 70)) * w.rps.reduce((a,b)=>a+b,0) - iaasSim.reduce((a,x)=>a+x.provisionedCapacity*.7,0)) / Math.max(1, Math.max(1,ceil(peak/70))*w.rps.reduce((a,b)=>a+b,0)) * 100), savedVsFixed: Math.max(0, (Math.max(1,ceil(peak/70))*rateCard.small*24 - iaas) / Math.max(1,Math.max(1,ceil(peak/70))*rateCard.small*24) * 100) } };
}
