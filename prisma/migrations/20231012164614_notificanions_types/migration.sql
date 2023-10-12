/*
  Warnings:

  - You are about to drop the column `userQuery` on the `Notification` table. All the data in the column will be lost.
  - You are about to drop the `_NotificationToUser` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "NotificationCode" ADD VALUE 'CreateIdea';
ALTER TYPE "NotificationCode" ADD VALUE 'ContestInit';
ALTER TYPE "NotificationCode" ADD VALUE 'IdeaDuplicate';
ALTER TYPE "NotificationCode" ADD VALUE 'NoticePriorToStartContest';
ALTER TYPE "NotificationCode" ADD VALUE 'HalfOfTheParticipationPhaseContest';
ALTER TYPE "NotificationCode" ADD VALUE 'InitVotingContest';
ALTER TYPE "NotificationCode" ADD VALUE 'AdvanceNoticeAtTheEndOfTheContest';
ALTER TYPE "NotificationCode" ADD VALUE 'InitDeliberationInContest';
ALTER TYPE "NotificationCode" ADD VALUE 'DateEndContest';
ALTER TYPE "NotificationCode" ADD VALUE 'ChangeLifeCycleInIdea';
ALTER TYPE "NotificationCode" ADD VALUE 'AddedYouToARoom';
ALTER TYPE "NotificationCode" ADD VALUE 'ExpelledYouFromARoom';
ALTER TYPE "NotificationCode" ADD VALUE 'RegistrationConfirmation';
ALTER TYPE "NotificationCode" ADD VALUE 'RequestToEnterTheRoom';
ALTER TYPE "NotificationCode" ADD VALUE 'SimilarIdea';
ALTER TYPE "NotificationCode" ADD VALUE 'FeaturedIdea';
ALTER TYPE "NotificationCode" ADD VALUE 'IdeaInContest';
ALTER TYPE "NotificationCode" ADD VALUE 'expertEvaluationScope';
ALTER TYPE "NotificationCode" ADD VALUE 'expertChangeEvaluationScope';

-- DropForeignKey
ALTER TABLE "_NotificationToUser" DROP CONSTRAINT "_NotificationToUser_A_fkey";

-- DropForeignKey
ALTER TABLE "_NotificationToUser" DROP CONSTRAINT "_NotificationToUser_B_fkey";

-- AlterTable
ALTER TABLE "Notification" DROP COLUMN "userQuery";

-- DropTable
DROP TABLE "_NotificationToUser";
