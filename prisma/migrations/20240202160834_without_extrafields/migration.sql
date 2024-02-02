/*
  Warnings:

  - You are about to drop the column `WithoutExtrafields` on the `Room` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Room" DROP COLUMN "WithoutExtrafields",
ADD COLUMN     "withoutExtrafields" BOOLEAN NOT NULL DEFAULT false;
