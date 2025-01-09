import { prisma } from '@/server/db';

type UserBpd = {
  email?: string;
  sapId?: string;
  firstName?: string;
  lastName?: string;
};

export async function sessionUserBpd(user: UserBpd) {
  if (!user.email || !user.firstName || !user.lastName) {
    throw new Error('Incomplete user data');
  }

  let userSession = await prisma.user.findUnique({
    where: { email: user.email },
    include: { role: true }
  });

  if (!userSession) {
    const dateNow = new Date();

    userSession = await prisma.user.create({
      data: {
        email: user.email,
        isSSO: true,
        confirmed: true,
        name: user.sapId,
        emailVerified: dateNow,
        role: {
          connect: { name: 'USER' }
        },
        details: {
          create: {
            firstName: user.firstName,
            firstLastName: user.lastName,
            cityId: '203'
          }
        }
      },
      include: { role: true }
    });
  }

  return {
    user: {
      ...userSession,
      role: userSession?.role ?? null,
      createdAt: userSession?.createdAt?.getTime(),
      updatedAt: userSession?.updatedAt?.getTime(),
      emailVerified: userSession?.emailVerified?.getTime() ?? null,
      lastConnectionAt: userSession?.lastConnectionAt?.getTime() ?? null,
      passwordUpdatedAt: userSession?.passwordUpdatedAt?.getTime() ?? null
    }
  };
}
