import { prisma } from '@/server/db';
import { type Prisma } from '@prisma/client';
import { getLogger } from '../logging/logUtils';

const createIdeaLog = ({ oldFields, newFields, ideaId, userId }: { oldFields: Prisma.JsonValue; newFields: Prisma.JsonValue; ideaId: string, userId: string }) => {
  return prisma.ideaLog.create({data:{
    newFields: newFields ?? {},
    oldFields: oldFields ?? {},
    ideaId: ideaId,
    userId: userId
  }}).catch((err) => {
    getLogger('IdeaLog').error(err);
    throw err;
  });
  
  
};

export default createIdeaLog;
