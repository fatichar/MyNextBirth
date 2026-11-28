"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatPercent } from "@/lib/utils";
import type { ImpactStats } from "@/lib/impact-analytics";
import { ImpactPanel } from "./ImpactPanel";
import { StatCard } from "./StatCard";

type Stats = Awaited<
  ReturnType<typeof import("@/lib/analytics").getAggregateStats>
>;

type ProfileRow = {
  id: string;
  slug: string;
  title: string;
  earthType: string;
  weight: number;
  enabled: boolean;
  isDraftContent: boolean;
  speciesName: string;
  stageCount: number;
};

type Props = {
  stats: Stats;
  impact: ImpactStats;
  profiles: ProfileRow[];
  from: string;
  to: string;
};

export function AdminDashboard({ stats, impact, profiles, from, to }: Props) {
  const router = useRouter();
  const [fromVal, setFromVal] = useState(from);
  const [toVal, setToVal] = useState(to);
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function applyFilter(e: React.FormEvent) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (fromVal) q.set("from", fromVal);
    if (toVal) q.set("to", toVal);
    router.push(`/admin?${q.toString()}`);
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  async function toggleEnabled(id: string, enabled: boolean) {
    setSaving(id);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/profiles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, enabled: !enabled }),
      });
      if (!res.ok) throw new Error("Update failed");
      setMessage("Profile updated");
      router.refresh();
    } catch {
      setMessage("Update failed");
    } finally {
      setSaving(null);
    }
  }

  async function updateWeight(id: string, weight: number) {
    setSaving(id);
    try {
      const res = await fetch("/api/admin/profiles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, weight }),
      });
      if (!res.ok) throw new Error("Update failed");
      setMessage("Weight updated");
      router.refresh();
    } catch {
      setMessage("Update failed");
    } finally {
      setSaving(null);
    }
  }

  async function exportCsv(kind: "events" | "impact" = "events") {
    const q = new URLSearchParams();
    if (fromVal) q.set("from", fromVal);
    if (toVal) q.set("to", toVal);
    q.set("kind", kind);
    window.location.href = `/api/admin/export?${q.toString()}`;
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl">Dashboard</h1>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => void exportCsv()}>
            Export events CSV
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => void exportCsv("impact")}>
            Export impact CSV
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => void logout()}>
            Sign out
          </Button>
        </div>
      </div>

      <form
        onSubmit={applyFilter}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-white/10 bg-void-900/40 p-4"
      >
        <div>
          <label htmlFor="from" className="block text-xs text-void-500">
            From
          </label>
          <input
            id="from"
            type="date"
            value={fromVal}
            onChange={(e) => setFromVal(e.target.value)}
            className="mt-1 rounded-lg border border-white/15 bg-void-950 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="to" className="block text-xs text-void-500">
            To
          </label>
          <input
            id="to"
            type="date"
            value={toVal}
            onChange={(e) => setToVal(e.target.value)}
            className="mt-1 rounded-lg border border-white/15 bg-void-950 px-2 py-1.5 text-sm"
          />
        </div>
        <Button type="submit" size="sm">
          Apply
        </Button>
      </form>

      <ImpactPanel impact={impact} />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Journeys started" value={String(stats.totals.journeysStarted)} />
        <StatCard
          label="Completed"
          value={String(stats.totals.journeysCompleted)}
        />
        <StatCard
          label="Completion rate"
          value={formatPercent(stats.totals.completionRate, 0)}
        />
        <StatCard
          label="Choice retained"
          value={formatPercent(stats.movement.retainedPct, 0)}
        />
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 p-5">
          <h2 className="font-medium text-void-100">Initial Earth choice</h2>
          <ul className="mt-3 space-y-1 text-sm text-void-300">
            <li>
              Existing: {stats.initialChoice.existing} (
              {formatPercent(stats.initialChoice.existingPct, 0)})
            </li>
            <li>
              Vegan: {stats.initialChoice.vegan} (
              {formatPercent(stats.initialChoice.veganPct, 0)})
            </li>
          </ul>
        </div>
        <div className="rounded-2xl border border-white/10 p-5">
          <h2 className="font-medium text-void-100">Final Earth choice</h2>
          <ul className="mt-3 space-y-1 text-sm text-void-300">
            <li>
              Existing: {stats.finalChoice.existing} (
              {formatPercent(stats.finalChoice.existingPct, 0)})
            </li>
            <li>
              Vegan: {stats.finalChoice.vegan} (
              {formatPercent(stats.finalChoice.veganPct, 0)})
            </li>
          </ul>
        </div>
        <div className="rounded-2xl border border-white/10 p-5 md:col-span-2">
          <h2 className="font-medium text-void-100">Movement</h2>
          <ul className="mt-3 space-y-1 text-sm text-void-300">
            <li>
              Existing → Vegan: {stats.movement.existingToVegan} (
              {formatPercent(stats.movement.existingToVeganPct, 0)})
            </li>
            <li>
              Vegan → Existing: {stats.movement.veganToExisting} (
              {formatPercent(stats.movement.veganToExistingPct, 0)})
            </li>
          </ul>
          <p className="mt-4 text-xs text-void-500">{stats.disclaimer}</p>
        </div>
      </section>

      <section>
        <h2 className="font-serif text-2xl">Life profiles</h2>
        <p className="mt-1 text-sm text-void-400">
          Enable/disable profiles and adjust assignment weights. Edit stage text
          and media via seed content or future admin editors — weights and flags
          here affect live assignment immediately.
        </p>
        {message && (
          <p className="mt-2 text-sm text-dawn-200" role="status">
            {message}
          </p>
        )}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-white/10 text-void-500">
              <tr>
                <th className="py-2 pr-3 font-medium">Profile</th>
                <th className="py-2 pr-3 font-medium">Earth</th>
                <th className="py-2 pr-3 font-medium">Weight</th>
                <th className="py-2 pr-3 font-medium">Stages</th>
                <th className="py-2 pr-3 font-medium">Status</th>
                <th className="py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((p) => (
                <tr key={p.id} className="border-b border-white/5">
                  <td className="py-3 pr-3">
                    <div className="text-void-100">{p.title}</div>
                    <div className="text-xs text-void-500">
                      {p.slug}
                      {p.isDraftContent ? " · draft" : ""}
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-void-300">{p.earthType}</td>
                  <td className="py-3 pr-3">
                    <input
                      type="number"
                      min={0}
                      defaultValue={p.weight}
                      className="w-20 rounded border border-white/15 bg-void-950 px-2 py-1"
                      onBlur={(e) => {
                        const w = Number(e.target.value);
                        if (Number.isFinite(w) && w !== p.weight) {
                          void updateWeight(p.id, w);
                        }
                      }}
                      aria-label={`Weight for ${p.slug}`}
                    />
                  </td>
                  <td className="py-3 pr-3 text-void-300">{p.stageCount}</td>
                  <td className="py-3 pr-3">
                    <span
                      className={
                        p.enabled ? "text-earth-vegan-light" : "text-void-500"
                      }
                    >
                      {p.enabled ? "Enabled" : "Disabled"}
                    </span>
                  </td>
                  <td className="py-3">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={saving === p.id}
                      onClick={() => void toggleEnabled(p.id, p.enabled)}
                    >
                      {p.enabled ? "Disable" : "Enable"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
