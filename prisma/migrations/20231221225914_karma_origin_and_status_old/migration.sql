-- AlterTable
ALTER TABLE "LifeCycleHistoric" ADD COLUMN     "diffTime" INTEGER DEFAULT 0,
ADD COLUMN     "oldStatusId" TEXT;

-- AlterTable
ALTER TABLE "UserToKarma" ADD COLUMN     "originId" TEXT;

-- AddForeignKey
ALTER TABLE "LifeCycleHistoric" ADD CONSTRAINT "LifeCycleHistoric_oldStatusId_fkey" FOREIGN KEY ("oldStatusId") REFERENCES "LifeCycle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserToKarma" ADD CONSTRAINT "UserToKarma_originId_fkey" FOREIGN KEY ("originId") REFERENCES "Idea"("id") ON DELETE SET NULL ON UPDATE CASCADE;
