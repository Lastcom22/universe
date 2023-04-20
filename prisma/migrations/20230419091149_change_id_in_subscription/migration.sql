/*
  Warnings:

  - The primary key for the `IdeaSubscription` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `IdeaSubscription` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "IdeaSubscription" DROP CONSTRAINT "IdeaSubscription_pkey",
DROP COLUMN "id",
ADD CONSTRAINT "IdeaSubscription_pkey" PRIMARY KEY ("userId", "ideaId");
