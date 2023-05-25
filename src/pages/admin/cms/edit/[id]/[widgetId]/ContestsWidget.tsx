import Button from "@/components/ui-component/Button";
import Loader from "@/components/ui-component/Loader";
import SelectWithTitle from "@/components/ui-component/SelectWithTitle";
import { type ContestContent } from "@/components/ui-component/Widgets/Contests";
import { api } from "@/utils/api"
import { useTranslations } from "next-intl";
import { useState } from "react";


const ContestsWidget = ({content, updateFn}: {content: ContestContent, updateFn: (content: any) => void}) => {
	const {data, isLoading} = api.contest.getAll.useQuery()
	const [selected, setSelected] = useState<string>(content?.contestId ?? "")
	const t = useTranslations("AdminCms")

	if (isLoading) {
		return <Loader/>
	}
	return <>
	<SelectWithTitle 
		label={t("select_contest_label")}
		options={data?.map((contest) => ({ value: contest.id, text: contest.id})) ?? []} 
		onChange={(val) => setSelected(val)}
		value={selected}
		id="contest-select-widget"/>
	<Button
        primary
        label={t('update_btn')}
        onClick={() => {
			if (selected.length)
	          updateFn({contestId: selected});
        }}
      />
	</>
}

export default ContestsWidget