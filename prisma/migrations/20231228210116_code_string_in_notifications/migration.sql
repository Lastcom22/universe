/*
  Warnings:

  - The primary key for the `ExpertAnswer` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `ExpertAnswer` table. All the data in the column will be lost.
  - Changed the type of `code` on the `Notification` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "ExpertAnswer" DROP CONSTRAINT "ExpertAnswer_pkey",
DROP COLUMN "id",
ADD CONSTRAINT "ExpertAnswer_pkey" PRIMARY KEY ("ideaId", "userId", "expertFieldId");

-- AlterTable
ALTER TABLE "Notification" DROP COLUMN "code",
ADD COLUMN     "code" TEXT NOT NULL;
