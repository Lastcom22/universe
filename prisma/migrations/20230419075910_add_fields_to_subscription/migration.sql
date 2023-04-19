-- CreateEnum
CREATE TYPE "TypeSubscription" AS ENUM ('HARD', 'SOFT');

-- AlterTable
ALTER TABLE "IdeaSubscription" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "type" "TypeSubscription" NOT NULL DEFAULT 'SOFT';
