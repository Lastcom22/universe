/* eslint-disable @typescript-eslint/no-non-null-assertion */
import type { Prisma } from '@prisma/client';
import useUserLanguage from '@/hooks/useUserLanguage';

import { ParceHtmlDOMPurify } from '@/utils/sanitizedHtml';
const HtmlFullWidthWidget = ({ widget }: { widget: { type: string; content: Prisma.JsonValue } }) => {
  const langUser = useUserLanguage();
  const locale = langUser[1]?.toUpperCase() ?? 'es';


  const widgetContent = widget.content as {[key:string]: string}

  const keys = Object.keys(widgetContent);
  const content = widgetContent.hasOwnProperty(locale) ? widgetContent[locale]! : keys.length ? widgetContent[keys[0]!]! : '';

  return <div className="flex lg:mx-[-55px] mb-5 quill-content">{ParceHtmlDOMPurify(content)}</div>;
};

export default HtmlFullWidthWidget;
