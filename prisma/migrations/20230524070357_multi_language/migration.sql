/*
  Warnings:

  - You are about to drop the column `additionalInformation` on the `Contest` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Contest` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `Contest` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Idea` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `Idea` table. All the data in the column will be lost.
  - You are about to drop the column `description` on the `Room` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `Room` table. All the data in the column will be lost.
  - You are about to drop the column `publicDescription` on the `Room` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Contest" DROP COLUMN "additionalInformation",
DROP COLUMN "description",
DROP COLUMN "title";

-- AlterTable
ALTER TABLE "Idea" DROP COLUMN "description",
DROP COLUMN "title";

-- AlterTable
ALTER TABLE "Room" DROP COLUMN "description",
DROP COLUMN "name",
DROP COLUMN "publicDescription";

-- CreateTable
CREATE TABLE "IdeaToLanguage" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,

    CONSTRAINT "IdeaToLanguage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContestToLanguage" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "additionalInformation" TEXT,
    "contestId" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,

    CONSTRAINT "ContestToLanguage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoomToLanguage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "publicDescription" TEXT,
    "roomId" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,

    CONSTRAINT "RoomToLanguage_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "IdeaToLanguage" ADD CONSTRAINT "IdeaToLanguage_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeaToLanguage" ADD CONSTRAINT "IdeaToLanguage_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContestToLanguage" ADD CONSTRAINT "ContestToLanguage_contestId_fkey" FOREIGN KEY ("contestId") REFERENCES "Contest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContestToLanguage" ADD CONSTRAINT "ContestToLanguage_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoomToLanguage" ADD CONSTRAINT "RoomToLanguage_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoomToLanguage" ADD CONSTRAINT "RoomToLanguage_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
