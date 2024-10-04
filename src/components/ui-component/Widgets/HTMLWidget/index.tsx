/* eslint-disable @typescript-eslint/no-non-null-assertion */
import type { Prisma } from '@prisma/client';
import useUserLanguage from '@/hooks/useUserLanguage';
import { ParceHtmlDOMPurify } from '@/utils/sanitizedHtml';

const HTMLWidget = ({ widget }: { widget: { type: string; content: Prisma.JsonValue } }) => {
  const langUser = useUserLanguage();
  const locale = langUser[1]?.toUpperCase() ?? 'es';

  const widgetContent = widget.content as { [key: string]: string };

  const keys = Object.keys(widgetContent);
  const content = widgetContent.hasOwnProperty(locale) ? widgetContent[locale]! : keys.length ? widgetContent[keys[0]!]! : '';

  return <div className="container quill-content mx-auto mb-5 max-w-6xl gap-12 py-8 max-sm:px-2">{ParceHtmlDOMPurify(content)}</div>;
};

export default HTMLWidget;
