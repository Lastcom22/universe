/*
  Warnings:

  - You are about to drop the `IdeaToLanguage` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `description` to the `Idea` table without a default value. This is not possible if the table is not empty.
  - Added the required column `title` to the `Idea` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "IdeaToLanguage" DROP CONSTRAINT "IdeaToLanguage_ideaId_fkey";

-- DropForeignKey
ALTER TABLE "IdeaToLanguage" DROP CONSTRAINT "IdeaToLanguage_languageId_fkey";

-- AlterTable
ALTER TABLE "Idea" ADD COLUMN     "description" TEXT NOT NULL,
ADD COLUMN     "title" TEXT NOT NULL;

-- DropTable
DROP TABLE "IdeaToLanguage";
