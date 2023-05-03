/*
  Warnings:

  - You are about to drop the column `contestId` on the `Idea` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Idea" DROP CONSTRAINT "Idea_contestId_fkey";

-- AlterTable
ALTER TABLE "Idea" DROP COLUMN "contestId",
ADD COLUMN     "attachments" TEXT[];

-- CreateTable
CREATE TABLE "IdeaToContest" (
    "ideaId" TEXT NOT NULL,
    "contestId" TEXT NOT NULL,
    "isWinner" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "IdeaToContest_pkey" PRIMARY KEY ("ideaId","contestId")
);

-- AddForeignKey
ALTER TABLE "IdeaToContest" ADD CONSTRAINT "IdeaToContest_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeaToContest" ADD CONSTRAINT "IdeaToContest_contestId_fkey" FOREIGN KEY ("contestId") REFERENCES "Contest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
