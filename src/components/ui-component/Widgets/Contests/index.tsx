/* eslint-disable @typescript-eslint/no-non-null-assertion */
import PresentContestComponent from "../../Contest/PresentContestComponent";
import { api } from "@/utils/api";
import Loader from "../../Loader";
import { type WidgetType } from "@/components/widgets";
import { type Prisma } from "@prisma/client";

export interface ContestContent {
	contestId: string
}

const Contests = ({widget, config}: {widget: WidgetType & { content: Prisma.JsonValue}, config: {getLanguageId: () => string}}) => {
	const {data, isLoading} = api.contest.get.useQuery({id: (widget.content as unknown as ContestContent).contestId})

	if (isLoading) {
		return <Loader/>
	}

	return <div className="container mx-auto items-center justify-center gap-12 py-16 max-w-6xl">
		<PresentContestComponent
                        key={`contest-${data?.id ?? 0}`}
                        contest={data!}
                        oneColumn={true}
						getLanguageId={config.getLanguageId}
                      />
	</div>
}

export default Contests