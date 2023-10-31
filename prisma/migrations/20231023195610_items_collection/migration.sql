-- CreateEnum
CREATE TYPE "ItemPageCollectionTypes" AS ENUM ('MODAL', 'VIDEO', 'ARCHIVE', 'LINK', 'ARTICLE');

-- AlterEnum
ALTER TYPE "PageTypes" ADD VALUE 'SIMPLE';

-- CreateTable
CREATE TABLE "PagesCollectionItems" (
    "id" TEXT NOT NULL,
    "image" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT NOT NULL,
    "type" "ItemPageCollectionTypes" NOT NULL DEFAULT 'LINK',
    "openNewPage" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "PagesCollectionItems_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PageItemCollectionToTranslation" (
    "itemId" TEXT NOT NULL,
    "langId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "url" TEXT,

    CONSTRAINT "PageItemCollectionToTranslation_pkey" PRIMARY KEY ("itemId","langId")
);

-- CreateTable
CREATE TABLE "PageCollectionItemAttachment" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "size" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "itemId" TEXT NOT NULL,

    CONSTRAINT "PageCollectionItemAttachment_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "PagesCollectionItems" ADD CONSTRAINT "PagesCollectionItems_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageItemCollectionToTranslation" ADD CONSTRAINT "PageItemCollectionToTranslation_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "PagesCollectionItems"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageItemCollectionToTranslation" ADD CONSTRAINT "PageItemCollectionToTranslation_langId_fkey" FOREIGN KEY ("langId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageCollectionItemAttachment" ADD CONSTRAINT "PageCollectionItemAttachment_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "PagesCollectionItems"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
