import { useLocale } from "next-intl";
import parse, { domToReact, Element } from 'html-react-parser';

const HTMLWidget = ({widget}: {widget: {}}) => {
	const locale = useLocale().toUpperCase();
  	const content = widget.content.hasOwnProperty(locale) ? widget.content[locale] : { title: '', desc: '' };

	return <div className="container mx-auto flex flex-col items-center justify-center gap-12 px-4 py-16 max-w-6xl">{parse(content)}</div>
}

export default HTMLWidget