import type { IdeaView } from '@/components/ui-component/Idea';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

const IdeaMainPanel = ({idea, getLanguageId} : { idea: IdeaView} & WithLanguageProps ) => {

    const langId = getLanguageId();
    const t = useTranslations("IdeaDetail");

	return <>
		<div className="rounded border shadow-md bg-white mb-5 h-1/2 my-4">
			<div className='h-2/3 p-4'>
            <ContentCopyIcon fontSize="small" /> {t('ideaDuplicate')}
            </div>
            <div className='py-1 px-4'>
                {idea.mainIdea?.map((main)=>{
                    const ideaInfo = main.duplicateIdea.ideaInfo.find((x)=> x.languageId === langId)?.title ?? main.duplicateIdea.ideaInfo[0]?.title
                    return (
                        <div key={main.id} className='my-2'>
                            <Link href={`ideas/${main.duplicateIdea.id}/view`} target='_blank'>
                            <p className='text-secondary text-sm'>{ideaInfo}</p>
                            </Link>
                        </div>
                   
                    )

                } )}
            </div>
		</div>
	</>
};

export default withLanguage(IdeaMainPanel);
