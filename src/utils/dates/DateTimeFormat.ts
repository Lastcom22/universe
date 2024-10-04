import { env } from '@/env.mjs';

function DateTimeFormat(fecha?: Date, langUser?: string, dateStyle?: 'long' | 'medium' | 'short', noTime?: boolean) {
  const lang = langUser ?? env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

  const styleDate = dateStyle ?? 'long';

  if (noTime) {
    const formatter = new Intl.DateTimeFormat(lang, { dateStyle: styleDate, timeZone: env.NEXT_PUBLIC_CONFIG_ZONETIME });
    return formatter.format(fecha);
  } else {
    const formatter = new Intl.DateTimeFormat(lang, {
      dateStyle: styleDate,
      timeStyle: 'medium',
      timeZone: env.NEXT_PUBLIC_CONFIG_ZONETIME
    });
    return formatter.format(fecha);
  }
}

export default DateTimeFormat;
