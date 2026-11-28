import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAggregateStats } from "@/lib/analytics";
import { getImpactStats } from "@/lib/impact-analytics";
import { prisma } from "@/lib/db";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return (
      <div className="mx-auto max-w-md">
        <h1 className="font-serif text-3xl">Administrator sign-in</h1>
        <p className="mt-2 text-sm text-void-400">
          Credentials are configured via environment variables. Never commit
          passwords.
        </p>
        <div className="mt-8">
          <AdminLoginForm />
        </div>
      </div>
    );
  }

  const sp = await searchParams;
  const from = sp.from ? new Date(sp.from) : undefined;
  const to = sp.to ? new Date(sp.to) : undefined;

  const [stats, impact, profiles] = await Promise.all([
    getAggregateStats({ from, to }),
    getImpactStats({ from, to }),
    prisma.lifeProfile.findMany({
      orderBy: [{ earthType: "asc" }, { weight: "desc" }],
      include: { species: true, _count: { select: { stages: true } } },
    }),
  ]);

  return (
    <AdminDashboard
      stats={stats}
      impact={impact}
      profiles={profiles.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        earthType: p.earthType,
        weight: p.weight,
        enabled: p.enabled,
        isDraftContent: p.isDraftContent,
        speciesName: p.species.name,
        stageCount: p._count.stages,
      }))}
      from={sp.from ?? ""}
      to={sp.to ?? ""}
    />
  );
}
