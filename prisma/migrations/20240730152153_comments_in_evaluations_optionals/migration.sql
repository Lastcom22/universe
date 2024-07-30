-- DropForeignKey
ALTER TABLE "ExpertAnswer" DROP CONSTRAINT "ExpertAnswer_commentId_fkey";

-- AlterTable
ALTER TABLE "ExpertAnswer" ALTER COLUMN "commentId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "ExpertAnswer" ADD CONSTRAINT "ExpertAnswer_commentId_fkey" FOREIGN KEY ("commentId") REFERENCES "Comment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
