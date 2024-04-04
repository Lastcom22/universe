-- CreateEnum
CREATE TYPE "IdeaType" AS ENUM ('IDEA', 'POSITIVE', 'IMPROVABLE');

-- AlterTable
ALTER TABLE "Idea" ADD COLUMN     "type" "IdeaType" NOT NULL DEFAULT 'IDEA';
