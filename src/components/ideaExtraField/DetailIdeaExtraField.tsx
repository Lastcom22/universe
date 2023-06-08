import { api } from "@/utils/api";
import { useRouter } from "next/router";
import Button from "../ui-component/Button";
import { useTranslations } from "next-intl";
import type { IdeaExtraField } from "@prisma/client";

const DetailIdeaExtraField = ({ideaExtrafield}: {ideaExtrafield: IdeaExtraField}) => {
    const t = useTranslations("CreateEditExtraFields");
    const router = useRouter();

    const editIdeaExtraField = (id: string) => {
        router.push(`/admin/config/ideaExtraFields/${id}/edit`).catch((err) => console.log(err))
    }

    const removeExtra = api.ideaExtraField.delete.useMutation()

    const removeExtraField = (id: string) => {
        removeExtra.mutateAsync({
            id: id
        })
        .then(() => router.reload())
        .catch((err) => console.log(err))
    }

    return(
        <>
            {ideaExtrafield.title}
            <Button label={t("edit")} onClick={() => editIdeaExtraField(ideaExtrafield.id)} />
            <Button label={t("delete")} onClick={() => removeExtraField(ideaExtrafield.id)} />
        </>
    )
}

export default DetailIdeaExtraField;