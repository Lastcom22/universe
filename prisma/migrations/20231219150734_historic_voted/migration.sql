-- CreateTable
CREATE TABLE "HistoricVoted" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,

    CONSTRAINT "HistoricVoted_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "HistoricVoted" ADD CONSTRAINT "HistoricVoted_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HistoricVoted" ADD CONSTRAINT "HistoricVoted_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
