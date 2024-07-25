/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';

export function FormatRelativeDate(dateString: string, en: boolean) {

  console.log(dateString)

  const inputDate = new Date(dateString);

  const resultado = formatDistanceToNow(inputDate, { addSuffix: true, locale: en ? undefined : es });

  return resultado;
}
