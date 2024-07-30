import { type Prisma } from '@prisma/client';

const addKarmaPoints = async (tx: Prisma.TransactionClient, userId: string, code: string, originId?: string) => {
  const karma = await tx.karma.findFirstOrThrow({
    where: {
      code: code
    }
  });

  if(!karma) return;

  const user = await tx.user.findUniqueOrThrow({
    where: {
      id: userId
    }
  });
  
  await tx.userToKarma.create({
    data: {
      originId: originId,
      userId: userId,
      karmaId: karma.id
    }
  });

  return await tx.user.update({
    data: {
      totalKarma: user.totalKarma + karma.value
    },
    where: {
      id: userId
    }
  });


};

export default addKarmaPoints;
