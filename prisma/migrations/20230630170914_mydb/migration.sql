/*
  Warnings:

  - You are about to drop the `TechnicalRevision` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ViabilityRevision` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[abbreviation]` on the table `Language` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "ExtraFieldType" AS ENUM ('STRING', 'LONGTEXT', 'AUTOCOMPLETE', 'DATE', 'NUMBER', 'BOOLEAN');

-- CreateEnum
CREATE TYPE "NotificationCode" AS ENUM ('AcceptedContributionOnIdea', 'AddedAsAuthorOnIdea', 'CreateCommentOnIdeaForSubscriber', 'CreateFollower', 'CreateIdeaByFollowed', 'CreateIdeaInRoom', 'DeleteAbuseReportOnComment', 'DeleteAbuseReportOnIdea', 'DeleteAbuseReportOnUser', 'IAbandonedRoom', 'ReceiveCommentOnIdea', 'ReceiveContributionOnIdea', 'ReceiveVoteOnIdea', 'RoomAccessRequestAdded', 'RoomAccessRequestRejected', 'RoomMembershipForYouAdded', 'UpdateIdeaByFollowed', 'UpdateIdeaForSubscriber', 'UpdateIdeaForExperts');

-- CreateEnum
CREATE TYPE "PageTypes" AS ENUM ('PAGE', 'REPOSITORY');

-- CreateEnum
CREATE TYPE "PageRepositoryItemType" AS ENUM ('LINK', 'ATTACHMENT');

-- CreateEnum
CREATE TYPE "CmsMenuItemType" AS ENUM ('MENU_ITEM', 'IDEATION_ITEM');

-- CreateEnum
CREATE TYPE "ExpertFormType" AS ENUM ('VIABILITY', 'TECH');

-- DropForeignKey
ALTER TABLE "TechnicalRevision" DROP CONSTRAINT "TechnicalRevision_revisorId_fkey";

-- DropForeignKey
ALTER TABLE "ViabilityRevision" DROP CONSTRAINT "ViabilityRevision_revisorId_fkey";

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Comment" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Contest" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Idea" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "duplicate" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "featured" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "IdeaToUser" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Language" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Room" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "totalKarma" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "UserDetails" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "country" TEXT,
ADD COLUMN     "image" TEXT,
ADD COLUMN     "web" TEXT;

-- DropTable
DROP TABLE "TechnicalRevision";

-- DropTable
DROP TABLE "ViabilityRevision";

-- CreateTable
CREATE TABLE "RoomInvitation" (
    "id" TEXT NOT NULL,
    "type" "RoomAccess" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "managed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "RoomInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserExtraField" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" "ExtraFieldType" NOT NULL,
    "placeholder" TEXT NOT NULL,
    "identification" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "required" BOOLEAN NOT NULL,
    "options" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserExtraField_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IdeaExtraField" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" "ExtraFieldType" NOT NULL,
    "placeholder" TEXT,
    "identification" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "options" TEXT,
    "required" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IdeaExtraField_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ValueExtraField" (
    "id" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "userExtraFieldId" TEXT,
    "ideaExtraFieldId" TEXT,
    "userId" TEXT,
    "ideaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ValueExtraField_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cities" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "latitude" TEXT NOT NULL,
    "longitude" TEXT NOT NULL,

    CONSTRAINT "Cities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tags" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT NOT NULL,

    CONSTRAINT "Tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Karma" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "value" INTEGER NOT NULL,
    "code" TEXT NOT NULL,

    CONSTRAINT "Karma_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserToKarma" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "karmaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserToKarma_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IdeaLog" (
    "id" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "oldFields" JSONB NOT NULL,
    "newFields" JSONB NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IdeaLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ObjectLog" (
    "id" TEXT NOT NULL,
    "objectId" TEXT NOT NULL,
    "objectType" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "oldFields" JSONB NOT NULL,
    "newFields" JSONB NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ObjectLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "name" TEXT NOT NULL,
    "code" "NotificationCode" NOT NULL,
    "userQuery" JSONB NOT NULL,
    "oneTimeNotification" BOOLEAN NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotificationToLanguage" (
    "id" TEXT NOT NULL,
    "defaultText" TEXT NOT NULL,
    "defaultEmailText" TEXT NOT NULL,
    "defaultSubject" TEXT NOT NULL,
    "defaultLink" TEXT NOT NULL,
    "notificationId" TEXT NOT NULL,
    "languageId" TEXT NOT NULL,

    CONSTRAINT "NotificationToLanguage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NotificationUser" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "seen" BOOLEAN NOT NULL DEFAULT false,
    "seenAt" TIMESTAMP(3),
    "sent" BOOLEAN NOT NULL DEFAULT false,
    "sentAt" TIMESTAMP(3),
    "sendingDate" TIMESTAMP(3),
    "text" TEXT NOT NULL,
    "link" TEXT NOT NULL,
    "emailSubject" TEXT NOT NULL,
    "emailText" TEXT NOT NULL,
    "notificationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "NotificationUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Widget" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "label" TEXT,

    CONSTRAINT "Widget_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Page" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "path" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type" "PageTypes" NOT NULL DEFAULT 'PAGE',
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Page_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PageRepositoryItem" (
    "id" TEXT NOT NULL,
    "image" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pageId" TEXT NOT NULL,
    "type" "PageRepositoryItemType" NOT NULL DEFAULT 'LINK',
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "PageRepositoryItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PageRepositoryItemCategory" (
    "itemId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,

    CONSTRAINT "PageRepositoryItemCategory_pkey" PRIMARY KEY ("itemId","categoryId")
);

-- CreateTable
CREATE TABLE "PageRepositoryCategory" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "PageRepositoryCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RepositoryCategoryToTranslation" (
    "categoryId" TEXT NOT NULL,
    "langId" TEXT NOT NULL,
    "title" TEXT NOT NULL,

    CONSTRAINT "RepositoryCategoryToTranslation_pkey" PRIMARY KEY ("categoryId","langId")
);

-- CreateTable
CREATE TABLE "PageItemToTranslation" (
    "itemId" TEXT NOT NULL,
    "langId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "url" TEXT,

    CONSTRAINT "PageItemToTranslation_pkey" PRIMARY KEY ("itemId","langId")
);

-- CreateTable
CREATE TABLE "PageRepositoryItemAttachment" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "size" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "itemId" TEXT NOT NULL,

    CONSTRAINT "PageRepositoryItemAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PageToWidget" (
    "pageId" TEXT NOT NULL,
    "widgetId" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PageToWidget_pkey" PRIMARY KEY ("pageId","widgetId")
);

-- CreateTable
CREATE TABLE "CmsMenuItem" (
    "id" TEXT NOT NULL,
    "type" "CmsMenuItemType" NOT NULL DEFAULT 'MENU_ITEM',
    "title" TEXT NOT NULL,
    "url" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "parentId" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CmsMenuItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CmsFooterMenuItem" (
    "id" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "CmsFooterMenuItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CmsFooterMenuItemTranslations" (
    "itemId" TEXT NOT NULL,
    "langId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,

    CONSTRAINT "CmsFooterMenuItemTranslations_pkey" PRIMARY KEY ("itemId","langId")
);

-- CreateTable
CREATE TABLE "CmsMenuItemTranslations" (
    "itemId" TEXT NOT NULL,
    "langId" TEXT NOT NULL,
    "text" TEXT NOT NULL,

    CONSTRAINT "CmsMenuItemTranslations_pkey" PRIMARY KEY ("itemId","langId")
);

-- CreateTable
CREATE TABLE "ExpertForm" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "type" "ExpertFormType" NOT NULL,

    CONSTRAINT "ExpertForm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExpertFormQuestion" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "weight" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ExpertFormQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExpertFormField" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "weight" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ExpertFormField_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExpertAnswer" (
    "ideaId" TEXT NOT NULL,
    "expertFieldId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "ExpertFormType" NOT NULL,
    "formId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExpertAnswer_pkey" PRIMARY KEY ("expertFieldId","userId")
);

-- CreateTable
CREATE TABLE "_LanguageToUser" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "_CategoryToUser" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "_NotificationToUser" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "ExpertForm_type_key" ON "ExpertForm"("type");

-- CreateIndex
CREATE UNIQUE INDEX "_LanguageToUser_AB_unique" ON "_LanguageToUser"("A", "B");

-- CreateIndex
CREATE INDEX "_LanguageToUser_B_index" ON "_LanguageToUser"("B");

-- CreateIndex
CREATE UNIQUE INDEX "_CategoryToUser_AB_unique" ON "_CategoryToUser"("A", "B");

-- CreateIndex
CREATE INDEX "_CategoryToUser_B_index" ON "_CategoryToUser"("B");

-- CreateIndex
CREATE UNIQUE INDEX "_NotificationToUser_AB_unique" ON "_NotificationToUser"("A", "B");

-- CreateIndex
CREATE INDEX "_NotificationToUser_B_index" ON "_NotificationToUser"("B");

-- CreateIndex
CREATE UNIQUE INDEX "Language_abbreviation_key" ON "Language"("abbreviation");

-- AddForeignKey
ALTER TABLE "RoomInvitation" ADD CONSTRAINT "RoomInvitation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoomInvitation" ADD CONSTRAINT "RoomInvitation_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ValueExtraField" ADD CONSTRAINT "ValueExtraField_userExtraFieldId_fkey" FOREIGN KEY ("userExtraFieldId") REFERENCES "UserExtraField"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ValueExtraField" ADD CONSTRAINT "ValueExtraField_ideaExtraFieldId_fkey" FOREIGN KEY ("ideaExtraFieldId") REFERENCES "IdeaExtraField"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ValueExtraField" ADD CONSTRAINT "ValueExtraField_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ValueExtraField" ADD CONSTRAINT "ValueExtraField_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserToKarma" ADD CONSTRAINT "UserToKarma_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserToKarma" ADD CONSTRAINT "UserToKarma_karmaId_fkey" FOREIGN KEY ("karmaId") REFERENCES "Karma"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeaLog" ADD CONSTRAINT "IdeaLog_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeaLog" ADD CONSTRAINT "IdeaLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ObjectLog" ADD CONSTRAINT "ObjectLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationToLanguage" ADD CONSTRAINT "NotificationToLanguage_notificationId_fkey" FOREIGN KEY ("notificationId") REFERENCES "Notification"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationToLanguage" ADD CONSTRAINT "NotificationToLanguage_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationUser" ADD CONSTRAINT "NotificationUser_notificationId_fkey" FOREIGN KEY ("notificationId") REFERENCES "Notification"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NotificationUser" ADD CONSTRAINT "NotificationUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageRepositoryItem" ADD CONSTRAINT "PageRepositoryItem_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageRepositoryItemCategory" ADD CONSTRAINT "PageRepositoryItemCategory_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "PageRepositoryItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageRepositoryItemCategory" ADD CONSTRAINT "PageRepositoryItemCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "PageRepositoryCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageRepositoryCategory" ADD CONSTRAINT "PageRepositoryCategory_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepositoryCategoryToTranslation" ADD CONSTRAINT "RepositoryCategoryToTranslation_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "PageRepositoryCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RepositoryCategoryToTranslation" ADD CONSTRAINT "RepositoryCategoryToTranslation_langId_fkey" FOREIGN KEY ("langId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageItemToTranslation" ADD CONSTRAINT "PageItemToTranslation_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "PageRepositoryItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageItemToTranslation" ADD CONSTRAINT "PageItemToTranslation_langId_fkey" FOREIGN KEY ("langId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageRepositoryItemAttachment" ADD CONSTRAINT "PageRepositoryItemAttachment_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "PageRepositoryItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageToWidget" ADD CONSTRAINT "PageToWidget_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "Page"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PageToWidget" ADD CONSTRAINT "PageToWidget_widgetId_fkey" FOREIGN KEY ("widgetId") REFERENCES "Widget"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsMenuItem" ADD CONSTRAINT "CmsMenuItem_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "CmsMenuItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsFooterMenuItemTranslations" ADD CONSTRAINT "CmsFooterMenuItemTranslations_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "CmsFooterMenuItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsFooterMenuItemTranslations" ADD CONSTRAINT "CmsFooterMenuItemTranslations_langId_fkey" FOREIGN KEY ("langId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsMenuItemTranslations" ADD CONSTRAINT "CmsMenuItemTranslations_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "CmsMenuItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsMenuItemTranslations" ADD CONSTRAINT "CmsMenuItemTranslations_langId_fkey" FOREIGN KEY ("langId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExpertFormQuestion" ADD CONSTRAINT "ExpertFormQuestion_formId_fkey" FOREIGN KEY ("formId") REFERENCES "ExpertForm"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExpertFormField" ADD CONSTRAINT "ExpertFormField_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "ExpertFormQuestion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExpertAnswer" ADD CONSTRAINT "ExpertAnswer_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExpertAnswer" ADD CONSTRAINT "ExpertAnswer_expertFieldId_fkey" FOREIGN KEY ("expertFieldId") REFERENCES "ExpertFormField"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExpertAnswer" ADD CONSTRAINT "ExpertAnswer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LanguageToUser" ADD CONSTRAINT "_LanguageToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_LanguageToUser" ADD CONSTRAINT "_LanguageToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CategoryToUser" ADD CONSTRAINT "_CategoryToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CategoryToUser" ADD CONSTRAINT "_CategoryToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_NotificationToUser" ADD CONSTRAINT "_NotificationToUser_A_fkey" FOREIGN KEY ("A") REFERENCES "Notification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_NotificationToUser" ADD CONSTRAINT "_NotificationToUser_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
