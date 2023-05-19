/*
  Warnings:

  - You are about to drop the column `isInitial` on the `LifeCycle` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "LifeCycle" DROP COLUMN "isInitial",
ADD COLUMN     "order" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Room" ALTER COLUMN "secret" SET DEFAULT false;
