import { PrismaClient } from "@prisma/client";
import {
  species,
  lifeProfiles,
  sampleJourneyLabels,
} from "../src/content/life-profiles";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding MyNextBirth content…");

  // Clear content tables in dependency order (keep journeys in dev if needed —
  // full reset via migrate reset). For seed re-run, wipe content + samples.
  await prisma.sampleJourneyRef.deleteMany();
  await prisma.sourceRef.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.lifeStage.deleteMany();
  await prisma.lifeProfile.deleteMany();
  await prisma.species.deleteMany();

  for (const s of species) {
    await prisma.species.create({ data: s });
  }
  console.log(`  species: ${species.length}`);

  for (const profile of lifeProfiles) {
    const sp = await prisma.species.findUniqueOrThrow({
      where: { slug: profile.speciesSlug },
    });

    const created = await prisma.lifeProfile.create({
      data: {
        slug: profile.slug,
        speciesId: sp.id,
        earthType: profile.earthType,
        title: profile.title,
        summary: profile.summary,
        sex: profile.sex,
        industryOrUse: profile.industryOrUse,
        geographicHint: profile.geographicHint,
        weight: profile.weight,
        isDraftContent: profile.isDraftContent ?? true,
        sensitivityNote: profile.sensitivityNote,
        relevanceTags: profile.relevanceTags ?? [],
        isFallback: profile.isFallback ?? false,
        enabled: true,
        stages: {
          create: profile.stages.map((stage) => ({
            slug: stage.slug,
            title: stage.title,
            sortOrder: stage.sortOrder,
            description: stage.description,
            textOnlyVersion: stage.textOnlyVersion,
            transcript: stage.transcript,
            sensitivityNote: stage.sensitivityNote,
            isIntense: stage.isIntense ?? false,
            enabled: true,
            media: {
              create: (stage.media ?? []).map((m, i) => ({
                provider: m.provider,
                url: m.url || "placeholder://pending",
                embedUrl: m.embedUrl,
                posterUrl: m.posterUrl,
                durationSec: m.durationSec,
                altText: m.altText,
                caption: m.caption,
                attribution: m.attribution,
                sortOrder: i,
                enabled: true,
              })),
            },
            sources: {
              create: (stage.sources ?? []).map((src, i) => ({
                title: src.title,
                publisher: src.publisher,
                url: src.url,
                publishedDate: src.publishedDate,
                accessDate: src.accessDate,
                notes: src.notes,
                sortOrder: i,
              })),
            },
          })),
        },
      },
    });

    console.log(`  life profile: ${created.slug}`);
  }

  for (const sample of sampleJourneyLabels) {
    const profile = await prisma.lifeProfile.findUniqueOrThrow({
      where: { slug: sample.profileSlug },
    });
    await prisma.sampleJourneyRef.create({
      data: {
        label: sample.label,
        lifeProfileId: profile.id,
      },
    });
  }
  console.log(`  sample journey refs: ${sampleJourneyLabels.length}`);

  await prisma.appSetting.upsert({
    where: { key: "content_version" },
    create: { key: "content_version", value: { version: 1, note: "initial draft seed" } },
    update: { value: { version: 1, note: "initial draft seed" } },
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
