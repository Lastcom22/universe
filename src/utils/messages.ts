/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { env } from '@/env.mjs';
import pick from 'lodash/pick';
import { type GetServerSidePropsContext } from 'next';

const langDefault = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

export const getUserLocale = async (context: GetServerSidePropsContext) => {
  const { getServerAuthSession } = await import('@/server/auth');
  const { prisma } = await import('@/server/db');

  const availableLanguages = ['ES', 'EN', 'IT'];

  const session = await getServerAuthSession(context);
  let userLocale = langDefault;
  if (session?.user) {
    const details = await prisma.userDetails.findUnique({
      where: {
        userId: session.user.id
      }
    });

    if (details && details.language && availableLanguages.includes(details.language)) {
      userLocale = details.language;
    } else {
      userLocale = langDefault;
    }
  }
  return userLocale;
};

export const getUserLocaleMessages = async (context: GetServerSidePropsContext, messageList?: string[]) => {
  const userLocale = await getUserLocale(context);
  return await getLocaleMessages(userLocale, messageList);
};

export const getLocaleMessages = async (locale?: string, messageList?: string[]) => {
  const client = env.NEXT_PUBLIC_CONFIG_CLIENT;
  let messages;

  if (client === 'universe_santalucia') {
    messages = await import(`../../translations/santalucia/${locale?.toLocaleLowerCase() ?? langDefault}.json`);
  } else if (client === 'universe_hackia') {
    messages = await import(`../../translations/hackia/${locale?.toLocaleLowerCase() ?? langDefault}.json`);
  } else if (client === 'universe_repsol') {
    messages = await import(`../../translations/repsol/${locale?.toLocaleLowerCase() ?? langDefault}.json`);
  } else if (client === 'universe_sgs') {
    messages = await import(`../../translations/sgs/${locale?.toLocaleLowerCase() ?? langDefault}.json`);
  } else if (client === 'universe_uc3m' || client === 'universe_PackagingInnovationHub') {
    messages = await import(`../../translations/default-alternative/${locale?.toLocaleLowerCase() ?? langDefault}.json`);
  } else {
    messages = await import(`../../translations/${locale?.toLocaleLowerCase() ?? langDefault}.json`);
  }
  return pick(messages, messageList ?? []);
};