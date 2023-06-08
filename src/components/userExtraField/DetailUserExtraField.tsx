import { api } from "@/utils/api";
import { useRouter } from "next/router";
import Button from "../ui-component/Button";
import { useTranslations } from "next-intl";
import type  { UserExtraField } from "@prisma/client";

const DetailUserExtraField = ({userExtraField}: {userExtraField: UserExtraField}) => {
    const t = useTranslations("CreateEditExtraFields");
    const router = useRouter();

    const editUserExtraField = (id: string) => {
        router.push(`/admin/config/userExtraFields/${id}/edit`).catch((err) => console.log(err))
    }

    const goToListUserExtrafield = () => {
        router.push(`/admin/config/userExtraFields`).catch((err) => console.log(err))
    }

    const removeExtra = api.userExtraField.delete.useMutation()

    const removeExtraField = (id: string) => {
        removeExtra.mutateAsync({
            id: id
        })
        .then(() => goToListUserExtrafield())
        .catch((err) => console.log(err))
    }

    return(
        <>
            {userExtraField.title}
            {userExtraField.description}
            {userExtraField.options}
            {userExtraField.identification}
            {userExtraField.placeholder}
            {userExtraField.type}
            {userExtraField.required}
            <Button label={t("edit")} onClick={() => editUserExtraField(userExtraField.id)} />
            <Button label={t("delete")} onClick={() => removeExtraField(userExtraField.id)} />
        </>
    )
}

export default DetailUserExtraField;