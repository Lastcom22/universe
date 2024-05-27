-- AlterTable
ALTER TABLE "Bag" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "ideavisible" SET DEFAULT false,
ALTER COLUMN "blockVotes" SET DEFAULT false,
ALTER COLUMN "blockComments" SET DEFAULT false,
ALTER COLUMN "blockEdit" SET DEFAULT false,
ALTER COLUMN "hideIdeasInSearchSimilar" SET DEFAULT false;
