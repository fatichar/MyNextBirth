-- CreateEnum
CREATE TYPE "SnapshotPhase" AS ENUM ('INITIAL', 'COMMITTED', 'FOLLOWUP');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "EventType" ADD VALUE 'ESCAPE_ATTEMPTED';
ALTER TYPE "EventType" ADD VALUE 'ENCOUNTER_VIEWED';
ALTER TYPE "EventType" ADD VALUE 'ALLY_ANSWERED';
ALTER TYPE "EventType" ADD VALUE 'IMPACT_VIEWED';
ALTER TYPE "EventType" ADD VALUE 'COMMITMENT_SUBMITTED';
ALTER TYPE "EventType" ADD VALUE 'SHARE_CLICKED';
ALTER TYPE "EventType" ADD VALUE 'SHARE_LANDING_VISITED';
ALTER TYPE "EventType" ADD VALUE 'FOLLOWUP_SUBMITTED';

-- AlterTable
ALTER TABLE "Journey" ADD COLUMN     "allyAnswer" TEXT,
ADD COLUMN     "contentVariant" TEXT,
ADD COLUMN     "referredByToken" TEXT;

-- CreateTable
CREATE TABLE "ConsumptionSnapshot" (
    "id" TEXT NOT NULL,
    "journeyId" TEXT NOT NULL,
    "phase" "SnapshotPhase" NOT NULL,
    "product" TEXT NOT NULL,
    "servingsPerWeek" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConsumptionSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Commitment" (
    "id" TEXT NOT NULL,
    "journeyId" TEXT NOT NULL,
    "shareToken" TEXT NOT NULL,
    "checkinToken" TEXT NOT NULL,
    "tryFor30Days" BOOLEAN NOT NULL DEFAULT false,
    "remainingYears" DOUBLE PRECISION NOT NULL,
    "animalsBefore" DOUBLE PRECISION NOT NULL,
    "animalsAfter" DOUBLE PRECISION NOT NULL,
    "animalsReleased" DOUBLE PRECISION NOT NULL,
    "landingVisits" INTEGER NOT NULL DEFAULT 0,
    "followupAt" TIMESTAMP(3),
    "followupOutcome" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Commitment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShareEvent" (
    "id" TEXT NOT NULL,
    "commitmentId" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShareEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ConsumptionSnapshot_phase_product_idx" ON "ConsumptionSnapshot"("phase", "product");

-- CreateIndex
CREATE UNIQUE INDEX "ConsumptionSnapshot_journeyId_phase_product_key" ON "ConsumptionSnapshot"("journeyId", "phase", "product");

-- CreateIndex
CREATE UNIQUE INDEX "Commitment_journeyId_key" ON "Commitment"("journeyId");

-- CreateIndex
CREATE UNIQUE INDEX "Commitment_shareToken_key" ON "Commitment"("shareToken");

-- CreateIndex
CREATE UNIQUE INDEX "Commitment_checkinToken_key" ON "Commitment"("checkinToken");

-- CreateIndex
CREATE INDEX "Commitment_createdAt_idx" ON "Commitment"("createdAt");

-- CreateIndex
CREATE INDEX "ShareEvent_commitmentId_idx" ON "ShareEvent"("commitmentId");

-- CreateIndex
CREATE INDEX "ShareEvent_method_idx" ON "ShareEvent"("method");

-- CreateIndex
CREATE INDEX "Journey_contentVariant_idx" ON "Journey"("contentVariant");

-- CreateIndex
CREATE INDEX "Journey_referredByToken_idx" ON "Journey"("referredByToken");

-- AddForeignKey
ALTER TABLE "ConsumptionSnapshot" ADD CONSTRAINT "ConsumptionSnapshot_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "Journey"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Commitment" ADD CONSTRAINT "Commitment_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "Journey"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShareEvent" ADD CONSTRAINT "ShareEvent_commitmentId_fkey" FOREIGN KEY ("commitmentId") REFERENCES "Commitment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
