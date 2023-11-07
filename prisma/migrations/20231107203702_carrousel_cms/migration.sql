-- CreateEnum
CREATE TYPE "CarouselItemType" AS ENUM ('VIDEO', 'SLIDE');

-- CreateEnum
CREATE TYPE "TextAlignType" AS ENUM ('TEXT_LEFT', 'TEXT_RIGHT', 'DEFAULT');

-- CreateTable
CREATE TABLE "cms_carousels" (
    "id" TEXT NOT NULL,
    "image" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type" "CarouselItemType" NOT NULL DEFAULT 'SLIDE',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "textAlign" "TextAlignType" NOT NULL DEFAULT 'DEFAULT',

    CONSTRAINT "cms_carousels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CarouselToTranslation" (
    "carouseld" TEXT NOT NULL,
    "langId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "url" TEXT,

    CONSTRAINT "CarouselToTranslation_pkey" PRIMARY KEY ("carouseld","langId")
);

-- AddForeignKey
ALTER TABLE "CarouselToTranslation" ADD CONSTRAINT "CarouselToTranslation_carouseld_fkey" FOREIGN KEY ("carouseld") REFERENCES "cms_carousels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CarouselToTranslation" ADD CONSTRAINT "CarouselToTranslation_langId_fkey" FOREIGN KEY ("langId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
