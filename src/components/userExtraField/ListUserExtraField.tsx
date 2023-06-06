import { api } from "@/utils/api";
import Button from "../ui-component/Button";
import { useRouter } from "next/router";
import withPermission, { type WithPermissionProps } from "@/hof/withPermission";
import NotAuthorized from "../ui-component/NotAuthorized";
import { useTranslations } from "next-intl";

const ListUserExtraField = ({ checkPermission }: WithPermissionProps) => {
    const t = useTranslations("CreateEditUserExtraFields");
    const router = useRouter();

    const { data: usersExtraFieldsData, refetch } = api.userExtraField.getAll.useQuery()

    const goToUserExtraField = (id: string) => {
        router.push(`/userExtraFields/${id}/view`).catch((err) => console.log(err))
    }

    const editUserExtraField = (id: string) => {
        router.push(`/userExtraFields/${id}/edit`).catch((err) => console.log(err))
    }

    const createUserExtraField = () => {
        router.push(`/userExtraFields/create`).catch((err) => console.log(err))
    }

    const removeExtra = api.userExtraField.delete.useMutation()

    const removeExtraField = (id: string) => {
        removeExtra.mutateAsync({
            id: id
        })
        .then(() => refetch())
        .catch((err) => console.log(err))
    }

    const isAllowed = checkPermission('view_user_extra_fields');

    return(
        <>
            {!isAllowed && <NotAuthorized/>}
            {isAllowed && (
                <div className="flex h-full w-4/6 max-w-6xl flex-col gap-6 rounded-xl bg-white p-10 pt-10 drop-shadow-lg">
                    <h1 className="mb-10 text-center text-6xl text-teal-600">Users extra fields</h1>
                    <Button classButton="text-white" label={t("create")} onClick={() => createUserExtraField()} />
                    {usersExtraFieldsData?.map((item) => {
                        return( 
                            <div className="flex justify-center gap-4" key={`userExtraField-${item.id}`}>
                                <Button classButton="text-white" label={item.title} onClick={() => goToUserExtraField(item.id)} />
                                <Button classButton="text-white" label={t("edit")} onClick={() => editUserExtraField(item.id)} />
                                <Button classButton="text-white" label={t("delete")} onClick={() => removeExtraField(item.id)} />
                            </div>
                        )
                    })}
                </div>
            )}
        </>
    )
}

export default withPermission(ListUserExtraField);