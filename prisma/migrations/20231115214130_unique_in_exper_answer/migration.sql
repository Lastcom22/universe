/*
  Warnings:

  - The primary key for the `ExpertAnswer` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE "ExpertAnswer" DROP CONSTRAINT "ExpertAnswer_pkey",
ADD CONSTRAINT "ExpertAnswer_pkey" PRIMARY KEY ("ideaId", "userId", "expertFieldId");
