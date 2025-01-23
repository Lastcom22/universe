import { type GetServerSidePropsContext } from 'next';
import { getServerSession } from 'next-auth';

import { prisma } from '@/server/db';
import { authOptions } from '@/server/auth';
import addKarmaPoints from './karma/karma-points';

export async function updateLastConnection(context: GetServerSidePropsContext) {
  try {
    const session = await getServerSession(context.req, context.res, authOptions);

    if (!session?.user?.email) {
      console.error('Unauthorized attempt to update connection');
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const user = await prisma.user.update({
      where: { email: session.user.email },
      data: { lastConnectionAt: new Date() },
      include: {
        karmaHistoric: {
          where: {
            karma: {
              code: 'k-daily-visit-user'
            },
            createdAt: {
              gte: today
            }
          }
        }
      }
    });

    if (user.karmaHistoric.length === 0) {
      await addKarmaPoints(prisma, user.id, 'k-daily-visit-user');
      console.log(`Karma points added for: ${session.user.email}`);
    } else {
      console.log(`Karma points already added for today: ${session.user.email}`);
    }

    console.log(`Last connection updated for: ${session.user.email}`);
  } catch (error) {
    console.error('Error updating last connection:', error);
  }
}