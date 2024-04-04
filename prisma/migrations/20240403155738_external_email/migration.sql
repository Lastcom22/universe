/*
  Warnings:

  - You are about to drop the column `externalEmails` on the `NotificationUser` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "NotificationUser" DROP COLUMN "externalEmails",
ADD COLUMN     "externalEmail" TEXT;
