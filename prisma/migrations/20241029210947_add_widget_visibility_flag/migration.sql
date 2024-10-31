-- AlterTable
ALTER TABLE "PageToWidget" ADD COLUMN     "visible" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "cms_carousels" ADD COLUMN     "visible" BOOLEAN NOT NULL DEFAULT true;
