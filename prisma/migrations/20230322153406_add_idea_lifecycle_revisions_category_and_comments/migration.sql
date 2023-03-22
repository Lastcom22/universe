-- CreateTable
CREATE TABLE "IdeaCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "IdeaCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LifeCycle" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "LifeCycle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LifeCycleHistoric" (
    "id" TEXT NOT NULL,
    "statusId" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "LifeCycleHistoric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Idea" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image" TEXT,
    "categoryId" TEXT NOT NULL,
    "statusId" TEXT NOT NULL,

    CONSTRAINT "Idea_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ViabilityRevision" (
    "id" TEXT NOT NULL,
    "revisorId" TEXT NOT NULL,

    CONSTRAINT "ViabilityRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TechnicalRevision" (
    "id" TEXT NOT NULL,
    "revisorId" TEXT NOT NULL,

    CONSTRAINT "TechnicalRevision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IdeaToUser" (
    "userId" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,
    "hasLiked" BOOLEAN NOT NULL,
    "hasView" BOOLEAN NOT NULL,

    CONSTRAINT "IdeaToUser_pkey" PRIMARY KEY ("userId","ideaId")
);

-- CreateTable
CREATE TABLE "Comment" (
    "id" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "ideaId" TEXT NOT NULL,

    CONSTRAINT "Comment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_ideaAuthors" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_ideaAuthors_AB_unique" ON "_ideaAuthors"("A", "B");

-- CreateIndex
CREATE INDEX "_ideaAuthors_B_index" ON "_ideaAuthors"("B");

-- AddForeignKey
ALTER TABLE "LifeCycleHistoric" ADD CONSTRAINT "LifeCycleHistoric_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "LifeCycle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LifeCycleHistoric" ADD CONSTRAINT "LifeCycleHistoric_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Idea" ADD CONSTRAINT "Idea_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Idea" ADD CONSTRAINT "Idea_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Idea" ADD CONSTRAINT "Idea_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "IdeaCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Idea" ADD CONSTRAINT "Idea_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "LifeCycle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ViabilityRevision" ADD CONSTRAINT "ViabilityRevision_revisorId_fkey" FOREIGN KEY ("revisorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TechnicalRevision" ADD CONSTRAINT "TechnicalRevision_revisorId_fkey" FOREIGN KEY ("revisorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeaToUser" ADD CONSTRAINT "IdeaToUser_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeaToUser" ADD CONSTRAINT "IdeaToUser_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ideaAuthors" ADD CONSTRAINT "_ideaAuthors_A_fkey" FOREIGN KEY ("A") REFERENCES "Idea"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ideaAuthors" ADD CONSTRAINT "_ideaAuthors_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
