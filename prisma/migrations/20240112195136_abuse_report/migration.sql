-- CreateEnum
CREATE TYPE "TypeItemReport" AS ENUM ('IDEA', 'COMMENT', 'USER');

-- CreateEnum
CREATE TYPE "StatusItemReport" AS ENUM ('DENOUNCED', 'IGNORED', 'DELETE');

-- CreateTable
CREATE TABLE "AbuseReport" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type" "TypeItemReport" NOT NULL,
    "status" "StatusItemReport" NOT NULL DEFAULT 'DENOUNCED',
    "Managed" BOOLEAN NOT NULL DEFAULT false,
    "ManagedId" TEXT,
    "abuseReportTypeId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "ideaId" TEXT,
    "commentId" TEXT,
    "userId" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "userReportId" TEXT,

    CONSTRAINT "AbuseReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AbuseReportType" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "typeName" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "AbuseReportType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AbuseReportTypeToLanguage" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "abuseReportTypeId" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,

    CONSTRAINT "AbuseReportTypeToLanguage_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AbuseReport" ADD CONSTRAINT "AbuseReport_ManagedId_fkey" FOREIGN KEY ("ManagedId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AbuseReport" ADD CONSTRAINT "AbuseReport_abuseReportTypeId_fkey" FOREIGN KEY ("abuseReportTypeId") REFERENCES "AbuseReportType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AbuseReport" ADD CONSTRAINT "AbuseReport_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AbuseReport" ADD CONSTRAINT "AbuseReport_commentId_fkey" FOREIGN KEY ("commentId") REFERENCES "Comment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AbuseReport" ADD CONSTRAINT "AbuseReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AbuseReport" ADD CONSTRAINT "AbuseReport_userReportId_fkey" FOREIGN KEY ("userReportId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AbuseReportTypeToLanguage" ADD CONSTRAINT "AbuseReportTypeToLanguage_abuseReportTypeId_fkey" FOREIGN KEY ("abuseReportTypeId") REFERENCES "AbuseReportType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AbuseReportTypeToLanguage" ADD CONSTRAINT "AbuseReportTypeToLanguage_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
