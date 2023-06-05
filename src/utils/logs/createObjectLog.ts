import { type Prisma } from '@prisma/client';
import { getLogger } from '../logging/logUtils';

const createObjectLog = ({
  tx,
  oldFields,
  newFields,
  objectId,
  objectType,
  userId
}: {
  tx: Prisma.TransactionClient;
  oldFields: Prisma.JsonValue;
  newFields: Prisma.JsonValue;
  objectId: string;
  objectType: string;
  userId: string;
}) => {
  return tx.objectLog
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
