/*
  Warnings:

  - The primary key for the `PageToWidget` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - Made the column `id` on table `PageToWidget` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "PageToWidget" DROP CONSTRAINT "PageToWidget_pkey",
ALTER COLUMN "id" SET NOT NULL,
ADD CONSTRAINT "PageToWidget_pkey" PRIMARY KEY ("id");
