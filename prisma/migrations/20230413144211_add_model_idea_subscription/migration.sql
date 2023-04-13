-- CreateTable
CREATE TABLE "IdeaSubscription" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,

    CONSTRAINT "IdeaSubscription_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "IdeaSubscription" ADD CONSTRAINT "IdeaSubscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeaSubscription" ADD CONSTRAINT "IdeaSubscription_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
