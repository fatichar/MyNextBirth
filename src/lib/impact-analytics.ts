/**
 * Admin-only impact metrics: what people commit to, what they report 30 days
 * later, and how sharing spreads the experience. Breakdowns by assigned life,
 * content variant and ally answer show which framing actually moves people.
 */
import { prisma } from "./db";
import { PRODUCTS } from "@/content/products";
import type { AggregateFilters } from "./analytics";

type Seg = {
  key: string;
  label: string;
  commitments: number;
  reducedPct: number;
  avgReleased: number;
  completed: number;
};

function dateWhere(f: AggregateFilters) {
  const startedAt: { gte?: Date; lte?: Date } = {};
  if (f.from) startedAt.gte = f.from;
  if (f.to) startedAt.lte = f.to;
  return Object.keys(startedAt).length ? { startedAt } : {};
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const pct = (a: number, b: number) => (b ? a / b : 0);

export async function getImpactStats(filters: AggregateFilters = {}) {
  const jw = dateWhere(filters);

  const [journeys, snapshots, shareEvents] = await Promise.all([
    prisma.journey.findMany({
      where: jw,
      select: {
        id: true,
        status: true,
        contentVariant: true,
        allyAnswer: true,
        referredByToken: true,
        assignedLife: { select: { slug: true, title: true } },
        commitment: {
          select: {
            shareToken: true,
            animalsReleased: true,
            tryFor30Days: true,
            landingVisits: true,
            followupAt: true,
            followupOutcome: true,
            _count: { select: { shareEvents: true } },
          },
        },
      },
    }),
    prisma.consumptionSnapshot.findMany({
      where: { journey: jw },
      select: { journeyId: true, phase: true, product: true, servingsPerWeek: true },
    }),
    prisma.shareEvent.groupBy({
      by: ["method"],
      where: { commitment: { journey: jw } },
      _count: true,
    }),
  ]);

  const completed = journeys.filter((j) => j.status === "COMPLETED");
  const committed = journeys.filter((j) => j.commitment);
  const reduced = committed.filter((j) => j.commitment!.animalsReleased > 0.005);
  const released = committed.map((j) => j.commitment!.animalsReleased);

  // Per product: initial vs committed vs follow-up among journeys with a commitment.
  const snap = new Map<string, Map<string, number>>(); // `${journeyId}|${phase}` → product → servings
  for (const s of snapshots) {
    const k = `${s.journeyId}|${s.phase}`;
    if (!snap.has(k)) snap.set(k, new Map());
    snap.get(k)!.set(s.product, s.servingsPerWeek);
  }
  const products = PRODUCTS.map((p) => {
    const rows = committed
      .map((j) => ({
        initial: snap.get(`${j.id}|INITIAL`)?.get(p.id),
        committed: snap.get(`${j.id}|COMMITTED`)?.get(p.id),
        followup: snap.get(`${j.id}|FOLLOWUP`)?.get(p.id),
      }))
      .filter((r) => r.initial !== undefined && r.committed !== undefined && r.initial > 0);
    const fu = rows.filter((r) => r.followup !== undefined);
    return {
      product: p.id,
      label: p.label,
      eaters: rows.length,
      avgInitial: avg(rows.map((r) => r.initial!)),
      avgCommitted: avg(rows.map((r) => r.committed!)),
      reducedPct: pct(rows.filter((r) => r.committed! < r.initial!).length, rows.length),
      followups: fu.length,
      avgFollowup: avg(fu.map((r) => r.followup!)),
    };
  });

  function segment(keyOf: (j: (typeof journeys)[number]) => { key: string; label: string } | null): Seg[] {
    const groups = new Map<string, { label: string; js: typeof journeys }>();
    for (const j of journeys) {
      const k = keyOf(j);
      if (!k) continue;
      if (!groups.has(k.key)) groups.set(k.key, { label: k.label, js: [] });
      groups.get(k.key)!.js.push(j);
    }
    return Array.from(groups.entries())
      .map(([key, g]) => {
        const c = g.js.filter((j) => j.commitment);
        return {
          key,
          label: g.label,
          completed: g.js.filter((j) => j.status === "COMPLETED").length,
          commitments: c.length,
          reducedPct: pct(c.filter((j) => j.commitment!.animalsReleased > 0.005).length, c.length),
          avgReleased: avg(c.map((j) => j.commitment!.animalsReleased)),
        };
      })
      .sort((a, b) => b.commitments - a.commitments);
  }

  // Sharing & invites
  const shared = committed.filter((j) => j.commitment!._count.shareEvents > 0);
  const totalShares = committed.reduce((s, j) => s + j.commitment!._count.shareEvents, 0);
  const landingVisits = committed.reduce((s, j) => s + j.commitment!.landingVisits, 0);
  const referred = journeys.filter((j) => j.referredByToken);
  const referredCommitted = referred.filter((j) => j.commitment);
  const followups = committed.filter((j) => j.commitment!.followupAt);
  const outcomes: Record<string, number> = {};
  for (const j of followups) {
    const o = j.commitment!.followupOutcome ?? "unknown";
    outcomes[o] = (outcomes[o] ?? 0) + 1;
  }

  return {
    funnel: {
      journeys: journeys.length,
      completed: completed.length,
      commitments: committed.length,
      commitRate: pct(committed.length, completed.length),
      reduced: reduced.length,
      reducedPct: pct(reduced.length, committed.length),
      tryFor30Days: committed.filter((j) => j.commitment!.tryFor30Days).length,
      avgReleased: avg(released),
      totalReleased: released.filter((r) => r > 0).reduce((a, b) => a + b, 0),
    },
    products,
    byLife: segment((j) =>
      j.assignedLife ? { key: j.assignedLife.slug, label: j.assignedLife.title } : null
    ),
    byVariant: segment((j) => ({ key: j.contentVariant ?? "none", label: j.contentVariant ?? "(none)" })),
    byAlly: segment((j) => (j.allyAnswer ? { key: j.allyAnswer, label: j.allyAnswer } : null)),
    sharing: {
      shareRate: pct(shared.length, reduced.length),
      totalShares,
      byMethod: Object.fromEntries(shareEvents.map((s) => [s.method, s._count])),
      landingVisits,
      visitsPerShare: pct(landingVisits, totalShares),
      referredStarted: referred.length,
      referredCompleted: referred.filter((j) => j.status === "COMPLETED").length,
      referredCommitted: referredCommitted.length,
      /** New committed journeys per committed journey: > 1 means it spreads by itself. */
      inviteRate: pct(referredCommitted.length, committed.length),
    },
    followup: {
      count: followups.length,
      rate: pct(followups.length, committed.filter((j) => j.commitment!.tryFor30Days).length),
      outcomes,
    },
  };
}

export type ImpactStats = Awaited<ReturnType<typeof getImpactStats>>;

/** One row per journey with a commitment, for CSV export. */
export async function exportImpactCsv(filters: AggregateFilters = {}): Promise<string> {
  const jw = dateWhere(filters);
  const rows = await prisma.journey.findMany({
    where: { ...jw, commitment: { isNot: null } },
    orderBy: { startedAt: "asc" },
    take: 50_000,
    select: {
      publicId: true,
      startedAt: true,
      contentVariant: true,
      allyAnswer: true,
      referredByToken: true,
      initialEarth: true,
      finalEarth: true,
      assignedLife: { select: { slug: true } },
      consumption: { select: { phase: true, product: true, servingsPerWeek: true } },
      commitment: {
        select: {
          animalsBefore: true,
          animalsAfter: true,
          animalsReleased: true,
          tryFor30Days: true,
          followupOutcome: true,
          _count: { select: { shareEvents: true } },
        },
      },
    },
  });
  const phases = ["INITIAL", "COMMITTED", "FOLLOWUP"] as const;
  const header = [
    "journey_public_id",
    "started_at",
    "variant",
    "assigned_life",
    "initial_earth",
    "final_earth",
    "ally_answer",
    "referred",
    "animals_before",
    "animals_after",
    "animals_released",
    "try_30_days",
    "shares",
    "followup_outcome",
    ...phases.flatMap((ph) => PRODUCTS.map((p) => `${ph.toLowerCase()}_${p.id}`)),
  ];
  const lines = rows.map((r) => {
    const by = (ph: string, prod: string) =>
      r.consumption.find((c) => c.phase === ph && c.product === prod)?.servingsPerWeek ?? "";
    return [
      r.publicId,
      r.startedAt.toISOString(),
      r.contentVariant ?? "",
      r.assignedLife?.slug ?? "",
      r.initialEarth ?? "",
      r.finalEarth ?? "",
      r.allyAnswer ?? "",
      r.referredByToken ? "1" : "0",
      r.commitment!.animalsBefore.toFixed(2),
      r.commitment!.animalsAfter.toFixed(2),
      r.commitment!.animalsReleased.toFixed(2),
      r.commitment!.tryFor30Days ? "1" : "0",
      String(r.commitment!._count.shareEvents),
      r.commitment!.followupOutcome ?? "",
      ...phases.flatMap((ph) => PRODUCTS.map((p) => String(by(ph, p.id)))),
    ].join(",");
  });
  return [header.join(","), ...lines].join("\n");
}
