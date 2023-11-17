/*
  Warnings:

  - You are about to drop the column `duplicate` on the `Idea` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Idea" DROP COLUMN "duplicate",
ADD COLUMN     "reportDuplicate" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "IdeasDuplicate" (
    "mainIdeaId" TEXT NOT NULL,
    "relatedIdeaId" TEXT NOT NULL,

    CONSTRAINT "IdeasDuplicate_pkey" PRIMARY KEY ("mainIdeaId","relatedIdeaId")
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
ALTER TABLE "IdeasDuplicate" ADD CONSTRAINT "IdeasDuplicate_mainIdeaId_fkey" FOREIGN KEY ("mainIdeaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeasDuplicate" ADD CONSTRAINT "IdeasDuplicate_relatedIdeaId_fkey" FOREIGN KEY ("relatedIdeaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "managedSimilarIdeas" ADD CONSTRAINT "managedSimilarIdeas_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "managedSimilarIdeas" ADD CONSTRAINT "managedSimilarIdeas_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
