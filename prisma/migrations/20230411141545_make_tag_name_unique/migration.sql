/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `IdeaTag` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "IdeaTag_name_key" ON "IdeaTag"("name");
