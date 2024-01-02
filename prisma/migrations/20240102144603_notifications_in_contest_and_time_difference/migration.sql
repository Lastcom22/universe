-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "timeDifference" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "NotificationUser" ADD COLUMN     "contestId" TEXT;

-- AddForeignKey
ALTER TABLE "NotificationUser" ADD CONSTRAINT "NotificationUser_contestId_fkey" FOREIGN KEY ("contestId") REFERENCES "Contest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
