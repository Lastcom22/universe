import { prisma } from '@/server/db';
import { type Prisma } from '@prisma/client';
import { getLogger } from '../logging/logUtils';

const createObjectLog = ({
  oldFields,
  newFields,
  objectId,
  objectType,
  userId
}: {
  oldFields: Prisma.JsonValue;
  newFields: Prisma.JsonValue;
  objectId: string;
  objectType: string;
  userId: string;
}) => {
  return prisma.objectLog
    .create({
      data: {
        newFields: newFields ?? {},
        oldFields: oldFields ?? {},
        objectId: objectId,
        objectType: objectType,
        userId: userId
      }
    })
    .catch((err) => {
      getLogger('ObjectLog').error(err);
      throw err;
    });
};

export default createObjectLog;
