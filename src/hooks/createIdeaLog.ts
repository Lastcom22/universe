import { prisma } from '@/server/db';
import { Prisma } from '@prisma/client';

const createIdeaLog = async ({ oldFields, newFields, ideaId, userId }: { oldFields: Prisma.JsonValue; newFields: Prisma.JsonValue; ideaId: string, userId: string }) => {
  console.log({data:{
    newFields: newFields,
    oldFields: oldFields,
    ideaId: ideaId,
    userId: userId
  }})
  const created = await prisma.ideaLog.create({data:{
    newFields: newFields ?? {},
    oldFields: oldFields ?? {},
    ideaId: ideaId,
    userId: userId
  }})
  console.log({created})
  
};

export default createIdeaLog;
