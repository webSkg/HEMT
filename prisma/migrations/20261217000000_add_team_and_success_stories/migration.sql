CREATE TABLE "TeamMember" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "description" TEXT NOT NULL DEFAULT '',
  "imageUrl" TEXT,
  "group" TEXT NOT NULL DEFAULT 'TEAM',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "publishStatus" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
  "deletedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "TeamMember_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "TeamMember_group_publishStatus_deletedAt_sortOrder_idx"
  ON "TeamMember"("group", "publishStatus", "deletedAt", "sortOrder");

CREATE TABLE "SuccessStory" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "fatherName" TEXT,
  "address" TEXT,
  "illness" TEXT NOT NULL,
  "treatmentStatus" TEXT NOT NULL,
  "summary" TEXT NOT NULL DEFAULT '',
  "imageUrl" TEXT,
  "detailPdfUrl" TEXT,
  "consentConfirmed" BOOLEAN NOT NULL DEFAULT false,
  "publishStatus" "PublishStatus" NOT NULL DEFAULT 'DRAFT',
  "deletedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SuccessStory_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "SuccessStory_publishStatus_deletedAt_createdAt_idx"
  ON "SuccessStory"("publishStatus", "deletedAt", "createdAt");
