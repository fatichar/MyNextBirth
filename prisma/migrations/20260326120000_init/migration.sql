-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "EarthType" AS ENUM ('EXISTING', 'VEGAN');

-- CreateEnum
CREATE TYPE "MediaProvider" AS ENUM ('SELF_HOSTED', 'YOUTUBE_PRIVACY', 'VIMEO', 'PLACEHOLDER');

-- CreateEnum
CREATE TYPE "JourneyStatus" AS ENUM ('STARTED', 'EARTH_CHOSEN', 'SPECIES_ASSIGNED', 'LIFE_VIEWING', 'REFLECTING', 'COMPLETED', 'ABANDONED');

-- CreateEnum
CREATE TYPE "EventType" AS ENUM ('PAGE_VISIT', 'JOURNEY_STARTED', 'EARTH_CHOSEN', 'LIFESTYLE_SUBMITTED', 'SPECIES_ASSIGNED', 'STAGE_OPENED', 'VIDEO_STARTED', 'VIDEO_PAUSED', 'VIDEO_COMPLETED', 'VIDEO_SKIPPED', 'VIDEO_REPLAYED', 'TEXT_ONLY_CHOSEN', 'REFLECTION_VIEWED', 'FINAL_CHOICE_SUBMITTED', 'JOURNEY_COMPLETED', 'SHARE_CARD_VIEWED');

-- CreateTable
CREATE TABLE "Species" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Species_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LifeProfile" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "speciesId" TEXT NOT NULL,
    "earthType" "EarthType" NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "sex" TEXT,
    "industryOrUse" TEXT,
    "geographicHint" TEXT,
    "weight" INTEGER NOT NULL DEFAULT 100,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "isDraftContent" BOOLEAN NOT NULL DEFAULT true,
    "sensitivityNote" TEXT,
    "relevanceTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isFallback" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LifeProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LifeStage" (
    "id" TEXT NOT NULL,
    "lifeProfileId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "textOnlyVersion" TEXT,
    "transcript" TEXT,
    "sensitivityNote" TEXT,
    "isIntense" BOOLEAN NOT NULL DEFAULT false,
    "enabled" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "LifeStage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MediaAsset" (
    "id" TEXT NOT NULL,
    "lifeStageId" TEXT NOT NULL,
    "provider" "MediaProvider" NOT NULL DEFAULT 'PLACEHOLDER',
    "url" TEXT NOT NULL,
    "embedUrl" TEXT,
    "posterUrl" TEXT,
    "durationSec" INTEGER,
    "altText" TEXT,
    "caption" TEXT,
    "attribution" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "enabled" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "MediaAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SourceRef" (
    "id" TEXT NOT NULL,
    "lifeStageId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "publisher" TEXT,
    "url" TEXT,
    "publishedDate" TEXT,
    "accessDate" TEXT,
    "notes" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "SourceRef_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Journey" (
    "id" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "status" "JourneyStatus" NOT NULL DEFAULT 'STARTED',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "lastActiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "referrer" TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "utmContent" TEXT,
    "utmTerm" TEXT,
    "dnt" BOOLEAN NOT NULL DEFAULT false,
    "requestKeyHash" TEXT,
    "userAgentHash" TEXT,
    "deviceClass" TEXT,
    "initialEarth" "EarthType",
    "finalEarth" "EarthType",
    "choiceChanged" BOOLEAN,
    "timeToEarthMs" INTEGER,
    "totalDurationMs" INTEGER,
    "lifestyleAnswers" JSONB,
    "assignedLifeId" TEXT,
    "completionToken" TEXT,

    CONSTRAINT "Journey_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EarthChoice" (
    "id" TEXT NOT NULL,
    "journeyId" TEXT NOT NULL,
    "phase" TEXT NOT NULL,
    "earth" "EarthType" NOT NULL,
    "timeToChooseMs" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EarthChoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InteractionEvent" (
    "id" TEXT NOT NULL,
    "journeyId" TEXT NOT NULL,
    "type" "EventType" NOT NULL,
    "clientEventId" TEXT,
    "lifeStageId" TEXT,
    "payload" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InteractionEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VideoWatchSummary" (
    "id" TEXT NOT NULL,
    "journeyId" TEXT NOT NULL,
    "lifeStageId" TEXT NOT NULL,
    "mediaAssetId" TEXT,
    "startedCount" INTEGER NOT NULL DEFAULT 0,
    "completedCount" INTEGER NOT NULL DEFAULT 0,
    "skipCount" INTEGER NOT NULL DEFAULT 0,
    "replayCount" INTEGER NOT NULL DEFAULT 0,
    "watchedSeconds" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "maxPercent" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "textOnlyUsed" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VideoWatchSummary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SampleJourneyRef" (
    "id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "lifeProfileId" TEXT NOT NULL,

    CONSTRAINT "SampleJourneyRef_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AppSetting" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppSetting_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "Species_slug_key" ON "Species"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "LifeProfile_slug_key" ON "LifeProfile"("slug");

-- CreateIndex
CREATE INDEX "LifeProfile_earthType_enabled_idx" ON "LifeProfile"("earthType", "enabled");

-- CreateIndex
CREATE INDEX "LifeProfile_speciesId_idx" ON "LifeProfile"("speciesId");

-- CreateIndex
CREATE INDEX "LifeStage_lifeProfileId_sortOrder_idx" ON "LifeStage"("lifeProfileId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "LifeStage_lifeProfileId_slug_key" ON "LifeStage"("lifeProfileId", "slug");

-- CreateIndex
CREATE INDEX "MediaAsset_lifeStageId_idx" ON "MediaAsset"("lifeStageId");

-- CreateIndex
CREATE INDEX "SourceRef_lifeStageId_idx" ON "SourceRef"("lifeStageId");

-- CreateIndex
CREATE UNIQUE INDEX "Journey_publicId_key" ON "Journey"("publicId");

-- CreateIndex
CREATE UNIQUE INDEX "Journey_completionToken_key" ON "Journey"("completionToken");

-- CreateIndex
CREATE INDEX "Journey_status_idx" ON "Journey"("status");

-- CreateIndex
CREATE INDEX "Journey_startedAt_idx" ON "Journey"("startedAt");

-- CreateIndex
CREATE INDEX "Journey_completedAt_idx" ON "Journey"("completedAt");

-- CreateIndex
CREATE INDEX "Journey_initialEarth_idx" ON "Journey"("initialEarth");

-- CreateIndex
CREATE INDEX "Journey_finalEarth_idx" ON "Journey"("finalEarth");

-- CreateIndex
CREATE INDEX "Journey_assignedLifeId_idx" ON "Journey"("assignedLifeId");

-- CreateIndex
CREATE INDEX "Journey_utmCampaign_idx" ON "Journey"("utmCampaign");

-- CreateIndex
CREATE INDEX "EarthChoice_earth_phase_idx" ON "EarthChoice"("earth", "phase");

-- CreateIndex
CREATE UNIQUE INDEX "EarthChoice_journeyId_phase_key" ON "EarthChoice"("journeyId", "phase");

-- CreateIndex
CREATE INDEX "InteractionEvent_journeyId_type_idx" ON "InteractionEvent"("journeyId", "type");

-- CreateIndex
CREATE INDEX "InteractionEvent_type_createdAt_idx" ON "InteractionEvent"("type", "createdAt");

-- CreateIndex
CREATE INDEX "InteractionEvent_createdAt_idx" ON "InteractionEvent"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "InteractionEvent_journeyId_clientEventId_key" ON "InteractionEvent"("journeyId", "clientEventId");

-- CreateIndex
CREATE INDEX "VideoWatchSummary_lifeStageId_idx" ON "VideoWatchSummary"("lifeStageId");

-- CreateIndex
CREATE UNIQUE INDEX "VideoWatchSummary_journeyId_lifeStageId_key" ON "VideoWatchSummary"("journeyId", "lifeStageId");

-- AddForeignKey
ALTER TABLE "LifeProfile" ADD CONSTRAINT "LifeProfile_speciesId_fkey" FOREIGN KEY ("speciesId") REFERENCES "Species"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LifeStage" ADD CONSTRAINT "LifeStage_lifeProfileId_fkey" FOREIGN KEY ("lifeProfileId") REFERENCES "LifeProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_lifeStageId_fkey" FOREIGN KEY ("lifeStageId") REFERENCES "LifeStage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SourceRef" ADD CONSTRAINT "SourceRef_lifeStageId_fkey" FOREIGN KEY ("lifeStageId") REFERENCES "LifeStage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Journey" ADD CONSTRAINT "Journey_assignedLifeId_fkey" FOREIGN KEY ("assignedLifeId") REFERENCES "LifeProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EarthChoice" ADD CONSTRAINT "EarthChoice_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "Journey"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InteractionEvent" ADD CONSTRAINT "InteractionEvent_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "Journey"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InteractionEvent" ADD CONSTRAINT "InteractionEvent_lifeStageId_fkey" FOREIGN KEY ("lifeStageId") REFERENCES "LifeStage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoWatchSummary" ADD CONSTRAINT "VideoWatchSummary_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "Journey"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoWatchSummary" ADD CONSTRAINT "VideoWatchSummary_lifeStageId_fkey" FOREIGN KEY ("lifeStageId") REFERENCES "LifeStage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SampleJourneyRef" ADD CONSTRAINT "SampleJourneyRef_lifeProfileId_fkey" FOREIGN KEY ("lifeProfileId") REFERENCES "LifeProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
