/*
  Warnings:

  - Added the required column `color` to the `IdeaCategory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `image` to the `IdeaCategory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `isInitial` to the `LifeCycle` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Idea" ADD COLUMN     "totalComments" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalLikes" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "totalViews" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "IdeaCategory" ADD COLUMN     "color" TEXT NOT NULL,
ADD COLUMN     "image" TEXT NOT NULL ;

-- AlterTable
ALTER TABLE "LifeCycle" ADD COLUMN     "isInitial" BOOLEAN NOT NULL;
