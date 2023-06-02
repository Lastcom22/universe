import { prisma } from '@/server/db';
import { Prisma } from '@prisma/client';

const createIdeaLog = async ({ oldFields, newFields, ideaId, userId }: { oldFields: Prisma.JsonValue; newFields: Prisma.JsonValue; ideaId: string, userId: string }) => {
  await prisma.ideaLog.create({data:{
    newFields: newFields ?? {},
    oldFields: oldFields ?? {},
    ideaId: ideaId,
    userId: userId
  }})
  
  
};

export default createIdeaLog;
