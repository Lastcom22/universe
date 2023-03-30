import type { Idea, User, IdeaCategory, LifeCycle, Comment, IdeaToUser } from '@prisma/client';
import Layout from '@/layout';
import { useRouter } from 'next/router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faComment, faThumbsUp, faCopy, faTriangleExclamation, faFile } from '@fortawesome/free-solid-svg-icons';
import Image from 'next/image';
import Link from 'next/link';
import type { IdeaView } from '../Idea';
import { useTranslations } from 'next-intl';
import { type GetStaticPropsContext } from 'next';
import { getLocaleMessages } from '@/utils/messages';

const IdeaDetail = ({idea}: {idea: IdeaView}) => {
	const t = useTranslations("IdeaDetails");
	return (
		<>
			<div className='w-3/4 flex flex-col mr-5'>
				<h2 className="w-1/4 text-xl mb-5">{idea.title}</h2>
				<div className="rounded border shadow-md bg-white p-10">
					<p>{idea.description}</p>
				</div>
				<div className="text-xs mt-4">
					<span> {t("duplicated")} 
						<FontAwesomeIcon icon={faCopy} />
					</span>
					<span className="float-right">{t("inappropriate")}
						<FontAwesomeIcon icon={faTriangleExclamation} />
					</span>
				</div>
				<div className="w-1/3 mt-7">
					<h2 className="mb-2">Ajduntos</h2>
					<div className="rounded border shadow-md bg-white p-3">
					<FontAwesomeIcon icon={faFile} />
					 attachment
					</div>
				</div>
			</div>
		</>
	);
};

export default IdeaDetail;

IdeaDetail.messages = ['IdeaDetails'];

export async function getStaticProps({ locale }: GetStaticPropsContext) {
  const messages = await getLocaleMessages(locale, IdeaDetail.messages);
  return {
	props: {
	  messages
	}
  };
}
