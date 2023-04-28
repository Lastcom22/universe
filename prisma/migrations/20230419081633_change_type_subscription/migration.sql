/*
  Warnings:

  - You are about to drop the column `type` on the `IdeaSubscription` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "IdeaSubscription" DROP COLUMN "type",
ADD COLUMN     "hard" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "soft" BOOLEAN NOT NULL DEFAULT false;

-- DropEnum
DROP TYPE "TypeSubscription";
