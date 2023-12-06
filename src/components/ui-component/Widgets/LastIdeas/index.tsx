import { useTranslations } from "next-intl";
import IdeaComponent from '@/components/ui-component/Idea';
import { api } from "@/utils/api";
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Button from "../../Button";
import { useRouter } from "next/router";

const LastIdeas = ({ }: { widget: { type: string, content: unknown } }) => {
	const t = useTranslations('Home')
	const router = useRouter();
	const { data } = api.ideas.getAll.useQuery({
		take: 4,
		sort: {
			createdAt: "desc"
		}
	})
	const { data: lifeCycleGroupData } = api.lifeCycleGroup.getAll.useQuery();

	if (!data) {
		return <></>
	}
	const handelClick = () => {
		void router.push(`/ideas/`);
	  };
	return <>
		<h2 className="border-b mb-5 pb-5">{t('last_ideas_header')}</h2>
		<div className="w-full p-3 grid grid-cols-1 sm:grid-cols-2 sm:p-0 lg:grid-cols-4 lg:p-0 gap-x-4 gap-y-12">
			{data[0].map(idea => {
				return <IdeaComponent key={`idea-${idea.id}`} idea={idea} lifeCycleGroup={lifeCycleGroupData ?? []} />
			})}
		</div>
		{data && <div className='flex justify-end my-3'><Button iconRight={faArrowRight as IconProp} classButton='justify-end' label={t('seeIdeas')} onClick={handelClick} /> </div> }
	</>
}

export default LastIdeas