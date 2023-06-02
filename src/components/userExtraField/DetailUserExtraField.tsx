import { api } from "@/utils/api";
import { useRouter } from "next/router";
import Button from "../ui-component/Button";

const DetailUserExtraField = () => {
    const router = useRouter();
    const userExtraFieldId = router.query.id as string;

    const editUserExtraField = (id: string) => {
        router.push(`/userExtraFields/${id}/edit`).catch((err) => console.log(err))
    }

    const goToListUserExtrafield = () => {
        router.push(`/userExtraFields`).catch((err) => console.log(err))
    }

    const { data: userExtraFieldData } = api.userExtraField.get.useQuery({id: userExtraFieldId})

    const removeExtra = api.userExtraField.delete.useMutation()

    const removeExtraField = async (id: string) => {
        await removeExtra.mutateAsync({
            id: id
        })
        .then(() => goToListUserExtrafield())
        .catch((err) => console.log(err))
    }

    return(
        <>
            {userExtraFieldData?.title}
            {userExtraFieldData?.description}
            {userExtraFieldData?.options}
            {userExtraFieldData?.identification}
            {userExtraFieldData?.placeholder}
            {userExtraFieldData?.type}
            {userExtraFieldData?.required}
            <Button label="editar" onClick={() => editUserExtraField(userExtraFieldId)} />
            <Button label="Borrar" onClick={() => removeExtraField(userExtraFieldId)} />
        </>
    )
}

export default DetailUserExtraField;