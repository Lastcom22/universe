import { prisma } from '@/server/db';
import { Prisma } from '@prisma/client';

const createObjectLog = async ({ oldFields, newFields, objectId, objectType, userId }: { oldFields: Prisma.JsonValue; newFields: Prisma.JsonValue; objectId: string, objectType: string,userId: string }) => {
  await prisma.objectLog.create({data:{
    newFields: newFields ?? {},
    oldFields: oldFields ?? {},
    objectId: objectId,
    objectType: objectType,
    userId: userId
  }})
  
  
};

export default createObjectLog;
