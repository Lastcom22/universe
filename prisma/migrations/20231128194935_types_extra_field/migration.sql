-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ExtraFieldType" ADD VALUE 'RADIO';
ALTER TYPE "ExtraFieldType" ADD VALUE 'TIME';
ALTER TYPE "ExtraFieldType" ADD VALUE 'HIDDEN';
ALTER TYPE "ExtraFieldType" ADD VALUE 'CHECK';
