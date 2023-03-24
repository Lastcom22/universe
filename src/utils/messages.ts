/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import { prisma } from '@/server/db';
import pick from 'lodash/pick';
import { type GetServerSidePropsContext } from 'next';
import { getServerAuthSession } from '@/server/auth';

export const getUserLocale = async (context: GetServerSidePropsContext) => {
  const session = await getServerAuthSession(context);
  let userLocale = 'en';
  if (session?.user) {
    const details = await prisma.userDetails.findUnique({
      where: {
        userId: session.user.id
      }
    });
    userLocale = details?.language ?? 'en';
  }
  return userLocale;
};

export const getUserLocaleMessages = async (context: GetServerSidePropsContext, messageList?: string[]) => {
  const userLocale = await getUserLocale(context);
  return await getLocaleMessages(userLocale, messageList);
};

export const getLocaleMessages = async (locale?: string, messageList?: string[]) => {
  const messages = await import(`../../translations/${locale ?? 'en'}.json`);
  return pick(messages, messageList ?? []);
};
