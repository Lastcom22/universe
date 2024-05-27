-- AlterTable
ALTER TABLE "Idea" ADD COLUMN     "bagId" TEXT;

-- CreateTable
CREATE TABLE "Bag" (
    "id" TEXT NOT NULL,
    "ideavisible" BOOLEAN NOT NULL,
    "blockVotes" BOOLEAN NOT NULL,
    "blockComments" BOOLEAN NOT NULL,
    "blockEdit" BOOLEAN NOT NULL,
    "hideIdeasInSearchSimilar" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Bag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BagToLanguage" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "bagId" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,

    CONSTRAINT "BagToLanguage_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Idea" ADD CONSTRAINT "Idea_bagId_fkey" FOREIGN KEY ("bagId") REFERENCES "Bag"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BagToLanguage" ADD CONSTRAINT "BagToLanguage_bagId_fkey" FOREIGN KEY ("bagId") REFERENCES "Bag"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BagToLanguage" ADD CONSTRAINT "BagToLanguage_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
