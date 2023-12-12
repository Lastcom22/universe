import type { IdeaView } from "../Idea";
import { useTranslations } from "next-intl";

const IdeaTags = ({ idea }: { idea: IdeaView }) => {
    const t = useTranslations('IdeaTags');

    return (
        <div className="rounded border shadow-md p-3 bg-white max-sm:flex max-sm:gap-3 flex-wrap w-full">
            <p className="text-md mb-3">{t('tags')}</p>
            {idea.tags?.map((tag) =>
                <span className="border border-slate-500 rounded p-1 label-text-xs text-gray-800 mr-2" key={tag.id}>{tag.name}</span>
            )}
        </div>
    );
};

export default IdeaTags;