-- AddForeignKey
ALTER TABLE "LifeCycleHistoric" ADD CONSTRAINT "LifeCycleHistoric_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
