import { api } from "@/utils/api";
import Button from "../ui-component/Button";
import { useRouter } from "next/router";
import withPermission, { type WithPermissionProps } from "@/hof/withPermission";
import NotAuthorized from "../ui-component/NotAuthorized";
import { useTranslations } from "next-intl";

const ListIdeaExtraField = ({ checkPermission } : WithPermissionProps) => {
    const t = useTranslations("CreateEditIdeaExtraFields");
    const router = useRouter();

    const { data: ideasExtraFieldsData, refetch } = api.ideaExtraField.getAll.useQuery()

    const goToIdeaExtraField = (id: string) => {
        router.push(`/ideaExtraFields/${id}/view`).catch((err) => console.log(err))
    }

    const goToCreateIdeaExtraField = () => {
        router.push(`/ideaExtraFields/create`).catch((err) => console.log(err))
    }

    const goToEditIdeaExtraField = (id: string) => {
        router.push(`/ideaExtraFields/${id}/edit`).catch((err) => console.log(err))
    }

    const removeExtra = api.ideaExtraField.delete.useMutation()

    const removeExtraField = (id: string) => {
        removeExtra.mutateAsync({
            id: id
        })
        .then(() => refetch())
        .catch((err) => console.log(err))
    }

  const isAllowed = checkPermission('view_idea_extra_field');

    return(
        <>
            {!isAllowed && <NotAuthorized />}
            {isAllowed && (
                <div className="flex h-full w-4/6 max-w-6xl flex-col gap-6 rounded-xl bg-white p-10 pt-10 drop-shadow-lg">
                    <h1 className="mb-10 text-center text-6xl text-teal-600">Ideas extra fields</h1>
                    <Button classButton="text-white" label={t("create")} onClick={() => goToCreateIdeaExtraField()} />
                    {ideasExtraFieldsData?.map((item) => {
                        return (
                            <div className="flex justify-center gap-4" key={`ideaExraFields-${item.id}`}>
                                <Button classButton="text-white" label={item.title} onClick={() => goToIdeaExtraField(item.id)} />
                                <Button classButton="text-white" label={t("edit")} onClick={() => goToEditIdeaExtraField(item.id)} />
                                <Button classButton="text-white" label={t("delete")} onClick={() => removeExtraField(item.id)} />
                            </div>
                        )
                    })}
                </div>
            )}
        </>
    )
}

export default withPermission(ListIdeaExtraField);