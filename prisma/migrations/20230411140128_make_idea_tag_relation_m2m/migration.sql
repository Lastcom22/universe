/*
  Warnings:

  - You are about to drop the column `tagId` on the `Idea` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Idea" DROP CONSTRAINT "Idea_tagId_fkey";

-- AlterTable
ALTER TABLE "Idea" DROP COLUMN "tagId";

-- CreateTable
CREATE TABLE "_IdeaToIdeaTag" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_IdeaToIdeaTag_AB_unique" ON "_IdeaToIdeaTag"("A", "B");

-- CreateIndex
CREATE INDEX "_IdeaToIdeaTag_B_index" ON "_IdeaToIdeaTag"("B");

-- AddForeignKey
ALTER TABLE "_IdeaToIdeaTag" ADD CONSTRAINT "_IdeaToIdeaTag_A_fkey" FOREIGN KEY ("A") REFERENCES "Idea"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IdeaToIdeaTag" ADD CONSTRAINT "_IdeaToIdeaTag_B_fkey" FOREIGN KEY ("B") REFERENCES "IdeaTag"("id") ON DELETE CASCADE ON UPDATE CASCADE;
