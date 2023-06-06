import { type Prisma } from '@prisma/client';

const addKarmaPoints = async (tx: Prisma.TransactionClient, userId: string, code: string) => {
  const karma = await tx.karma.findFirst({
    where: {
      code: code
    }
  });

  const user = await tx.user.findUniqueOrThrow({
    where: {
      id: userId
    }
  });

  if(!(karma && user)){ return }
  
  await tx.userToKarma.create({
    data: {
      userId: userId,
      karmaId: karma.id
    }
  });

  return tx.user.update({
    data: {
      totalKarma: user.totalKarma ?? 0 + karma.value
    },
    where: {
      id: userId
    }
  });
};

export default addKarmaPoints;
