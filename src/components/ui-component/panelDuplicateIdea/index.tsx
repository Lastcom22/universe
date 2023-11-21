import type { IdeaView } from '@/components/ui-component/Idea';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

const IdeaDuplicatePanel = ({idea, getLanguageId} : { idea: IdeaView} & WithLanguageProps ) => {

    const langId = getLanguageId();
    const t = useTranslations("IdeaDetail");

	return <>
		<div className="rounded border shadow-md bg-white mb-5 h-1/2">
			<div className='h-2/3 bg-yellow-100 p-4'>
            <FileCopyIcon fontSize="small" /> {t('ideaDuplicate')}
            </div>
            <div className='py-1 px-4'>
                {idea.duplicateIdea?.map((duplicate)=>{
                    const ideaInfo = duplicate.mainIdea.ideaInfo.find((x)=> x.languageId === langId)?.title ?? duplicate.mainIdea.ideaInfo[0]?.title
                    return (
                        <div key={duplicate.id} className='my-2'>
                            <Link href={`ideas/${duplicate.mainIdea.id}/view`} target='_blank'>
                            <p className='text-secondary text-sm'>{ideaInfo}</p>
                            </Link>
                        </div>
                   
                    )

                } )}
            </div>
		</div>
	</>
};

export default withLanguage(IdeaDuplicatePanel);
