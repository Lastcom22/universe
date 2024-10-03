import { type Prisma } from '@prisma/client';
import { getLogger } from '../logging/logUtils';

const createIdeaLog = ({
  tx,
  oldFields,
  newFields,
  ideaId,
  userId
}: {
  tx: Prisma.TransactionClient;
  oldFields: Prisma.JsonValue;
  newFields: Prisma.JsonValue;
  ideaId: string;
  userId: string;
}) => {
  return tx.ideaLog
    .create({
      data: {
        newFields: newFields ?? {},
        oldFields: oldFields ?? {},
        ideaId: ideaId,
        userId: userId
      }
    })
    .catch((err) => {
      getLogger('IdeaLog').error(err);
      throw err;
    });
};

export default createIdeaLog;
