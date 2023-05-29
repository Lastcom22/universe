import { useLocale } from 'next-intl';
import parse from 'html-react-parser';

const HTMLWidget = ({ widget }: { widget: { type: string; content: {[key: string]: string} } }) => {
  const locale = useLocale().toUpperCase();

  const keys = Object.keys(widget.content);
  const content = widget.content.hasOwnProperty(locale) ? widget.content[locale]! : keys.length ? widget.content[keys[0]!]! : '';

  return <div className="container mx-auto flex max-w-6xl flex-col items-center justify-center gap-12 px-4 py-16">{parse(content)}</div>;
};

export default HTMLWidget;
