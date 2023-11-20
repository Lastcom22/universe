/*
  Warnings:

  - You are about to drop the column `duplicate` on the `Idea` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Idea" DROP COLUMN "duplicate",
ADD COLUMN     "reportDuplicate" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "SimilarityRelationship" (
    "id" TEXT NOT NULL,
    "ideaAId" TEXT NOT NULL,
    "ideaBId" TEXT NOT NULL,

    CONSTRAINT "SimilarityRelationship_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IdeasDuplicate" (
    "id" TEXT NOT NULL,
    "mainIdeaId" TEXT NOT NULL,
    "duplicateIdeaId" TEXT NOT NULL,

    CONSTRAINT "IdeasDuplicate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "managedSimilarIdeas" (
    "id" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,
    "mainIdeaId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "managedSimilarIdeas_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "SimilarityRelationship" ADD CONSTRAINT "SimilarityRelationship_ideaAId_fkey" FOREIGN KEY ("ideaAId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SimilarityRelationship" ADD CONSTRAINT "SimilarityRelationship_ideaBId_fkey" FOREIGN KEY ("ideaBId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeasDuplicate" ADD CONSTRAINT "IdeasDuplicate_mainIdeaId_fkey" FOREIGN KEY ("mainIdeaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeasDuplicate" ADD CONSTRAINT "IdeasDuplicate_duplicateIdeaId_fkey" FOREIGN KEY ("duplicateIdeaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "managedSimilarIdeas" ADD CONSTRAINT "managedSimilarIdeas_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "managedSimilarIdeas" ADD CONSTRAINT "managedSimilarIdeas_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
