/*
  Warnings:

  - You are about to drop the column `country` on the `Cities` table. All the data in the column will be lost.
  - You are about to drop the column `country` on the `UserDetails` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Cities" DROP COLUMN "country",
ADD COLUMN     "countryId" TEXT;

-- AlterTable
ALTER TABLE "UserDetails" DROP COLUMN "country",
ADD COLUMN     "cityId" TEXT;

-- CreateTable
CREATE TABLE "Countries" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT,

    CONSTRAINT "Countries_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "UserDetails" ADD CONSTRAINT "UserDetails_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "Cities"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cities" ADD CONSTRAINT "Cities_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Countries"("id") ON DELETE SET NULL ON UPDATE CASCADE;
