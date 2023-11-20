-- AlterTable
ALTER TABLE "ExpertAnswer" ADD COLUMN     "commentId" TEXT NOT NULL DEFAULT '';

-- AddForeignKey
ALTER TABLE "ExpertAnswer" ADD CONSTRAINT "ExpertAnswer_commentId_fkey" FOREIGN KEY ("commentId") REFERENCES "Comment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
