-- CreateTable
CREATE TABLE "_ideaContributor" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_ideaContributor_AB_unique" ON "_ideaContributor"("A", "B");

-- CreateIndex
CREATE INDEX "_ideaContributor_B_index" ON "_ideaContributor"("B");

-- AddForeignKey
ALTER TABLE "_ideaContributor" ADD CONSTRAINT "_ideaContributor_A_fkey" FOREIGN KEY ("A") REFERENCES "Idea"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ideaContributor" ADD CONSTRAINT "_ideaContributor_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
