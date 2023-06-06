import { api } from "@/utils/api";
import { useRouter } from "next/router";
import Button from "../ui-component/Button";
import { useTranslations } from "next-intl";

const DetailIdeaExtraField = () => {
    const t = useTranslations("CreateEditIdeaExtraFields");
    const router = useRouter();
    const ideaExtraFieldId = router.query.id as string;

    const editIdeaExtraField = (id: string) => {
        router.push(`/ideaExtraFields/${id}/edit`).catch((err) => console.log(err))
    }

    const { data: IdeaExtraFieldData, refetch } = api.ideaExtraField.get.useQuery({id: ideaExtraFieldId})

    const removeExtra = api.ideaExtraField.delete.useMutation()

    const removeExtraField = (id: string) => {
        removeExtra.mutateAsync({
            id: id
        })
        .then(() => refetch())
        .catch((err) => console.log(err))
    }

    return(
        <>
            {IdeaExtraFieldData?.title}
            <Button label={t("edit")} onClick={() => editIdeaExtraField(ideaExtraFieldId)} />
            <Button label={t("delete")} onClick={() => removeExtraField(ideaExtraFieldId)} />
        </>
    )
}

export default DetailIdeaExtraField;