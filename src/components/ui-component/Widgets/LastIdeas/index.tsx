import { useLocale, useTranslations } from "next-intl";
import parse, { domToReact, Element } from 'html-react-parser';
import IdeaComponent from '@/components/ui-component/Idea';
import { api } from "@/utils/api";

const LastIdeas = ({widget}: {widget: {type: string, content: any}}) => {
	const t = useTranslations('Home')
	const {data} = api.ideas.getAll.useQuery({
		take: 4,
		sort: {
			createdAt: "desc"
		}
	})
	const { data: lifeCycleGroupData, isLoading: lifeCycleGroupIsLoading } = api.lifeCycleGroup.getAll.useQuery();
	
	if (!data) {
		return <></>
	}
	return <>
	<h2 className="border-b mb-5 pb-5">{t('last_ideas_header')}</h2>
	<div className="w-full grid grid-cols-4 gap-x-4 gap-y-12">
		{data[0].map(idea => {
			 return <IdeaComponent key={`idea-${idea.id}`} idea={idea} lifeCycleGroup={lifeCycleGroupData ?? []} />
		})}
	</div>
	</>
}

export default LastIdeas