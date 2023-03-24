-- CreateEnum
CREATE TYPE "IdeaState" AS ENUM ('PUBLISHED', 'DRAFT', 'DELETED');

-- AlterTable
ALTER TABLE "Idea" ADD COLUMN     "isPromising" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "state" "IdeaState" NOT NULL DEFAULT 'DRAFT';
