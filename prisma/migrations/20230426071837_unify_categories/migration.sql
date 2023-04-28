/*
  Warnings:

  - You are about to drop the `ContestCategory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `IdeaCategory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_ContestToContestCategory` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Idea" DROP CONSTRAINT "Idea_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "_ContestToContestCategory" DROP CONSTRAINT "_ContestToContestCategory_A_fkey";

-- DropForeignKey
ALTER TABLE "_ContestToContestCategory" DROP CONSTRAINT "_ContestToContestCategory_B_fkey";

-- DropTable
DROP TABLE "ContestCategory";

-- DropTable
DROP TABLE "IdeaCategory";

-- DropTable
DROP TABLE "_ContestToContestCategory";

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "image" TEXT,
    "contestExclusive" BOOLEAN NOT NULL,
    "roomExclusive" BOOLEAN NOT NULL,
    "selectable" BOOLEAN NOT NULL,
    "color" TEXT NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CategoryToContest" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "_CategoryToRoom" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_CategoryToContest_AB_unique" ON "_CategoryToContest"("A", "B");

-- CreateIndex
CREATE INDEX "_CategoryToContest_B_index" ON "_CategoryToContest"("B");

-- CreateIndex
CREATE UNIQUE INDEX "_CategoryToRoom_AB_unique" ON "_CategoryToRoom"("A", "B");

-- CreateIndex
CREATE INDEX "_CategoryToRoom_B_index" ON "_CategoryToRoom"("B");

-- AddForeignKey
ALTER TABLE "Idea" ADD CONSTRAINT "Idea_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CategoryToContest" ADD CONSTRAINT "_CategoryToContest_A_fkey" FOREIGN KEY ("A") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CategoryToContest" ADD CONSTRAINT "_CategoryToContest_B_fkey" FOREIGN KEY ("B") REFERENCES "Contest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CategoryToRoom" ADD CONSTRAINT "_CategoryToRoom_A_fkey" FOREIGN KEY ("A") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CategoryToRoom" ADD CONSTRAINT "_CategoryToRoom_B_fkey" FOREIGN KEY ("B") REFERENCES "Room"("id") ON DELETE CASCADE ON UPDATE CASCADE;
