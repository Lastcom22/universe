/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useLocale } from 'next-intl';
import parse from 'html-react-parser';
import type { Prisma } from '@prisma/client';

const HtmlFullWidthWidget = ({ widget }: { widget: { type: string; content: Prisma.JsonValue } }) => {
  const locale = useLocale().toUpperCase();

  const widgetContent = widget.content as {[key:string]: string}

  const keys = Object.keys(widgetContent);
  const content = widgetContent.hasOwnProperty(locale) ? widgetContent[locale]! : keys.length ? widgetContent[keys[0]!]! : '';

  return <div className="flex lg:mx-[-55px] mb-5">{parse(content)}</div>;
};

export default HtmlFullWidthWidget;
