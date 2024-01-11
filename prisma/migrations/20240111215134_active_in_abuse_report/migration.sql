-- AlterTable
ALTER TABLE "AbuseReport" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "AbuseReportType" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true;
