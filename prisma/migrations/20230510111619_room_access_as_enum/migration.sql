/*
  Warnings:

  - You are about to drop the column `identification` on the `Permission` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[identifier]` on the table `Permission` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `identifier` to the `Permission` table without a default value. This is not possible if the table is not empty.
  - Added the required column `access` to the `Room` table without a default value. This is not possible if the table is not empty.
  - Added the required column `description` to the `Room` table without a default value. This is not possible if the table is not empty.
  - Added the required column `publicDescription` to the `Room` table without a default value. This is not possible if the table is not empty.
  - Added the required column `secret` to the `Room` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "RoomAccess" AS ENUM ('DIRECT', 'PETITION', 'INVITATION');

-- DropIndex
DROP INDEX "Permission_identification_key";

-- AlterTable
ALTER TABLE "Idea" ADD COLUMN     "roomId" TEXT;

-- AlterTable
ALTER TABLE "Permission" DROP COLUMN "identification",
ADD COLUMN     "identifier" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Room" ADD COLUMN     "access" "RoomAccess" NOT NULL,
ADD COLUMN     "description" TEXT NOT NULL,
ADD COLUMN     "image" TEXT,
ADD COLUMN     "publicDescription" TEXT NOT NULL,
ADD COLUMN     "secret" BOOLEAN NOT NULL;

-- CreateTable
CREATE TABLE "_RoomToUser" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_RoomToUser_AB_unique" ON "_RoomToUser"("A", "B");

-- CreateIndex
CREATE INDEX "_RoomToUser_B_index" ON "_RoomToUser"("B");

-- CreateIndex
CREATE UNIQUE INDEX "Permission_identifier_key" ON "Permission"("identifier");

-- AddForeignKey
ALTER TABLE "Idea" ADD CONSTRAINT "Idea_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RoomToUser" ADD CONSTRAINT "_RoomToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "Room"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RoomToUser" ADD CONSTRAINT "_RoomToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
