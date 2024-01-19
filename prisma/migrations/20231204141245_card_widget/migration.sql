-- CreateTable
CREATE TABLE "translationsCardWidget" (
    "cardWidgetId" TEXT NOT NULL,
    "langId" TEXT NOT NULL,
    "title" TEXT,
    "body" TEXT,
    "url" TEXT,
    "titleUrl" TEXT,

    CONSTRAINT "translationsCardWidget_pkey" PRIMARY KEY ("cardWidgetId","langId")
);

-- CreateTable
CREATE TABLE "cardWidget" (
    "id" TEXT NOT NULL,
    "image" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "openNewPage" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "cardWidget_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "translationsCardWidget" ADD CONSTRAINT "translationsCardWidget_cardWidgetId_fkey" FOREIGN KEY ("cardWidgetId") REFERENCES "cardWidget"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "translationsCardWidget" ADD CONSTRAINT "translationsCardWidget_langId_fkey" FOREIGN KEY ("langId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
