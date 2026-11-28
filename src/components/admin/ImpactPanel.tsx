"use client";

import type { ImpactStats } from "@/lib/impact-analytics";
import { formatPercent } from "@/lib/utils";
import { formatAnimals } from "@/lib/impact";
import { StatCard } from "./StatCard";

function SegTable({ title, rows }: { title: string; rows: ImpactStats["byLife"] }) {
  return (
    <div className="rounded-2xl border border-white/10 p-5">
      <h3 className="font-medium text-void-100">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-void-500">No data yet.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="text-void-500">
              <tr>
                <th className="py-1 pr-3 font-medium">Segment</th>
                <th className="py-1 pr-3 font-medium">Completed</th>
                <th className="py-1 pr-3 font-medium">Commitments</th>
                <th className="py-1 pr-3 font-medium">Reduced</th>
                <th className="py-1 font-medium">Avg released</th>
              </tr>
            </thead>
            <tbody className="text-void-300">
              {rows.map((r) => (
                <tr key={r.key} className="border-t border-white/5">
                  <td className="py-1.5 pr-3 text-void-100">{r.label}</td>
                  <td className="py-1.5 pr-3">{r.completed}</td>
                  <td className="py-1.5 pr-3">{r.commitments}</td>
                  <td className="py-1.5 pr-3">{formatPercent(r.reducedPct, 0)}</td>
                  <td className="py-1.5">{formatAnimals(r.avgReleased)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** Impact is the primary outcome: what people commit to, keep, and pass on. */
export function ImpactPanel({ impact }: { impact: ImpactStats }) {
  const f = impact.funnel;
  const s = impact.sharing;
  return (
    <section className="space-y-6">
      <h2 className="font-serif text-2xl">Impact</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Commit rate (of completed)" value={formatPercent(f.commitRate, 0)} />
        <StatCard label="Reduced (of commitments)" value={formatPercent(f.reducedPct, 0)} />
        <StatCard label="Avg animals released" value={formatAnimals(f.avgReleased)} />
        <StatCard label="Total animals released" value={formatAnimals(f.totalReleased)} />
        <StatCard label="30-day trials" value={String(f.tryFor30Days)} />
        <StatCard
          label="Check-ins returned"
          value={`${impact.followup.count} (${formatPercent(impact.followup.rate, 0)})`}
        />
        <StatCard label="Share rate (of reducers)" value={formatPercent(s.shareRate, 0)} />
        <StatCard label="Invite rate" value={s.inviteRate.toFixed(2)} />
      </div>
      <p className="text-xs text-void-500">
        Invite rate = new committed journeys from shared links per committed journey. Above 1.0
        the experience spreads by itself. Released numbers are stated intent; check-ins measure
        follow-through.
      </p>

      <div className="rounded-2xl border border-white/10 p-5">
        <h3 className="font-medium text-void-100">By product (people who eat it)</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-void-500">
              <tr>
                <th className="py-1 pr-3 font-medium">Product</th>
                <th className="py-1 pr-3 font-medium">Eaters</th>
                <th className="py-1 pr-3 font-medium">Avg before</th>
                <th className="py-1 pr-3 font-medium">Avg committed</th>
                <th className="py-1 pr-3 font-medium">Reduced</th>
                <th className="py-1 font-medium">Avg at check-in (n)</th>
              </tr>
            </thead>
            <tbody className="text-void-300">
              {impact.products.map((p) => (
                <tr key={p.product} className="border-t border-white/5">
                  <td className="py-1.5 pr-3 text-void-100">{p.label}</td>
                  <td className="py-1.5 pr-3">{p.eaters}</td>
                  <td className="py-1.5 pr-3">{p.avgInitial.toFixed(1)}</td>
                  <td className="py-1.5 pr-3">{p.avgCommitted.toFixed(1)}</td>
                  <td className="py-1.5 pr-3">{formatPercent(p.reducedPct, 0)}</td>
                  <td className="py-1.5">
                    {p.followups ? `${p.avgFollowup.toFixed(1)} (${p.followups})` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SegTable title="By content variant (A/B)" rows={impact.byVariant} />
        <SegTable title="By answer: “whose side were you on?”" rows={impact.byAlly} />
      </div>
      <SegTable title="By assigned life" rows={impact.byLife} />

      <div className="rounded-2xl border border-white/10 p-5 text-sm text-void-300">
        <h3 className="font-medium text-void-100">Sharing</h3>
        <ul className="mt-2 space-y-1">
          <li>Shares: {s.totalShares} ({Object.entries(s.byMethod).map(([m, n]) => `${m}: ${n}`).join(", ") || "none"})</li>
          <li>Landing visits: {s.landingVisits} ({s.visitsPerShare.toFixed(2)} per share)</li>
          <li>
            Invited journeys: {s.referredStarted} started · {s.referredCompleted} completed ·{" "}
            {s.referredCommitted} committed
          </li>
          <li>
            Check-in outcomes:{" "}
            {Object.entries(impact.followup.outcomes).map(([o, n]) => `${o}: ${n}`).join(", ") || "none yet"}
          </li>
        </ul>
      </div>
    </section>
  );
}
