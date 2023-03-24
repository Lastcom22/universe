/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import pick from 'lodash/pick';

export const getLocaleMessages = async (locale?: string, messageList?: string[]) => {
  const messages = await import(`../../translations/${locale ?? 'en'}.json`);
  return pick(messages, messageList ?? []);
};
