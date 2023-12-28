/*
  Warnings:

  - The primary key for the `ExpertAnswer` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The required column `id` was added to the `ExpertAnswer` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.

*/
-- AlterTable
ALTER TABLE "ExpertAnswer" DROP CONSTRAINT "ExpertAnswer_pkey",
ADD COLUMN     "id" TEXT NOT NULL,
ADD CONSTRAINT "ExpertAnswer_pkey" PRIMARY KEY ("id");
