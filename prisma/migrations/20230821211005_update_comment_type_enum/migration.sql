-- CreateEnum
CREATE TYPE "IdeaEvaluationComment" AS ENUM ('IDEA', 'GENERAL', 'VIABILITY', 'TECH', 'REVISION');

-- AlterTable
ALTER TABLE "Comment" ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'IDEA';
