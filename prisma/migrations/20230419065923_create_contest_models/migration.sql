-- CreateEnum
CREATE TYPE "ContestVisibility" AS ENUM ('PUBLIC', 'PRIVATE');

-- CreateTable
CREATE TABLE "Contest" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "additionalInformation" TEXT,
    "privateIdeation" BOOLEAN NOT NULL DEFAULT true,
    "image" TEXT,
    "legalBases" TEXT,
    "roomId" TEXT NOT NULL,
    "visibility" "ContestVisibility" NOT NULL DEFAULT 'PRIVATE',
    "startDate" TIMESTAMP(3) NOT NULL,
    "voteDate" TIMESTAMP(3),
    "deliberationDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContestCategory" (
    "id" TEXT NOT NULL,
    "image" TEXT,
    "contestExclusive" BOOLEAN NOT NULL,
    "roomExclusive" BOOLEAN NOT NULL,
    "selectable" BOOLEAN NOT NULL,

    CONSTRAINT "ContestCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Room" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Room_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_ContestToContestCategory" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_ContestToContestCategory_AB_unique" ON "_ContestToContestCategory"("A", "B");

-- CreateIndex
CREATE INDEX "_ContestToContestCategory_B_index" ON "_ContestToContestCategory"("B");

-- AddForeignKey
ALTER TABLE "Contest" ADD CONSTRAINT "Contest_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ContestToContestCategory" ADD CONSTRAINT "_ContestToContestCategory_A_fkey" FOREIGN KEY ("A") REFERENCES "Contest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ContestToContestCategory" ADD CONSTRAINT "_ContestToContestCategory_B_fkey" FOREIGN KEY ("B") REFERENCES "ContestCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
