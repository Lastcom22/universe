/*
  Warnings:

  - Added the required column `LifeCycleGroupId` to the `LifeCycle` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "LifeCycle" ADD COLUMN     "LifeCycleGroupId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "LifeCycleGroup" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "LifeCycleGroup_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "LifeCycle" ADD CONSTRAINT "LifeCycle_LifeCycleGroupId_fkey" FOREIGN KEY ("LifeCycleGroupId") REFERENCES "LifeCycleGroup"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
