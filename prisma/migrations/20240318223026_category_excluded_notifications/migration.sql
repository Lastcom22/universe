-- CreateTable
CREATE TABLE "_CategoryToNotification" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_CategoryToNotification_AB_unique" ON "_CategoryToNotification"("A", "B");

-- CreateIndex
CREATE INDEX "_CategoryToNotification_B_index" ON "_CategoryToNotification"("B");

-- AddForeignKey
ALTER TABLE "_CategoryToNotification" ADD CONSTRAINT "_CategoryToNotification_A_fkey" FOREIGN KEY ("A") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CategoryToNotification" ADD CONSTRAINT "_CategoryToNotification_B_fkey" FOREIGN KEY ("B") REFERENCES "Notification"("id") ON DELETE CASCADE ON UPDATE CASCADE;
