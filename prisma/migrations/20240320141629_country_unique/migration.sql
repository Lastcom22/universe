/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `Countries` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Countries_name_key" ON "Countries"("name");
