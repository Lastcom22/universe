-- DropForeignKey
ALTER TABLE "Idea" DROP CONSTRAINT "Idea_tagId_fkey";

-- AlterTable
ALTER TABLE "Idea" ALTER COLUMN "tagId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Idea" ADD CONSTRAINT "Idea_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "IdeaTag"("id") ON DELETE SET NULL ON UPDATE CASCADE;
