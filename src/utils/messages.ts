/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */


import pick from 'lodash/pick';
import { type GetServerSidePropsContext } from 'next';

export const getUserLocale = async (context: GetServerSidePropsContext) => {
  const {getServerAuthSession} = await import('@/server/auth')
  const {prisma} = await import('@/server/db')

  const availableLanguages = ['ES', 'EN', 'IT'];
  
  const session = await getServerAuthSession(context);
  let userLocale = 'ES';
  if (session?.user) {
    const details = await prisma.userDetails.findUnique({
      where: {
        userId: session.user.id
      }
    });

    if (details && details.language && availableLanguages.includes(details.language)) {
      userLocale = details.language;
    } else {
      userLocale = 'ES'; 
    }
  }
  return userLocale;
};

export const getUserLocaleMessages = async (context: GetServerSidePropsContext, messageList?: string[]) => {
  const userLocale = await getUserLocale(context);
  return await getLocaleMessages(userLocale, messageList);
};

export const getLocaleMessages = async (locale?: string, messageList?: string[]) => {
  const messages = await import(`../../translations/${locale?.toLocaleLowerCase() ?? 'ES'}.json`);
  return pick(messages, messageList ?? []);
};
