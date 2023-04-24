-- DropForeignKey
ALTER TABLE "Contest" DROP CONSTRAINT "Contest_roomId_fkey";

-- AlterTable
ALTER TABLE "Contest" ALTER COLUMN "roomId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Contest" ADD CONSTRAINT "Contest_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE SET NULL ON UPDATE CASCADE;
