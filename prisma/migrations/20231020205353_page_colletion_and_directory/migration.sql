-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PageTypes" ADD VALUE 'DIRECTORY';
ALTER TYPE "PageTypes" ADD VALUE 'COLLECTION';

-- AlterTable
ALTER TABLE "Page" ADD COLUMN     "email" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "image" TEXT,
ADD COLUMN     "menu" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "position" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "Directory" (
    "pageColletionId" TEXT NOT NULL,
    "directoryId" TEXT NOT NULL,

    CONSTRAINT "Directory_pkey" PRIMARY KEY ("directoryId","pageColletionId")
);

-- CreateTable
CREATE TABLE "pageToLanguage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,

    CONSTRAINT "pageToLanguage_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Directory" ADD CONSTRAINT "Directory_pageColletionId_fkey" FOREIGN KEY ("pageColletionId") REFERENCES "Page"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Directory" ADD CONSTRAINT "Directory_directoryId_fkey" FOREIGN KEY ("directoryId") REFERENCES "Page"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pageToLanguage" ADD CONSTRAINT "pageToLanguage_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pageToLanguage" ADD CONSTRAINT "pageToLanguage_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
