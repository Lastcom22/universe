-- CreateTable
CREATE TABLE "CategoryHistoric" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "CategoryHistoric_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "CategoryHistoric" ADD CONSTRAINT "CategoryHistoric_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CategoryHistoric" ADD CONSTRAINT "CategoryHistoric_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CategoryHistoric" ADD CONSTRAINT "CategoryHistoric_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
