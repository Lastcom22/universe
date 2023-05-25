import { useLocale } from "next-intl";
import PresentContestComponent from "../../Contest/PresentContestComponent";
import { api } from "@/utils/api";
import Loader from "../../Loader";

const Contests = ({widget}: {widget: {}}) => {
	const locale = useLocale().toUpperCase();
	const {data, isLoading} = api.contest.get.useQuery({id: widget.content.contestId})

	if (isLoading) {
		return <Loader/>
	}

	return <div className="container mx-auto items-center justify-center gap-12 py-16 max-w-6xl">
		<PresentContestComponent
                        key={`contest-${data.id}`}
                        contest={data}
                        oneColumn={true}
                      />
	</div>
}

export default Contests