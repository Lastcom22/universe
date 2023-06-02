import { api } from "@/utils/api";
import Button from "../ui-component/Button";
import { useRouter } from "next/router";

const ListUserExtraField = () => {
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

    const removeExtraField = async (id: string) => {
        await removeExtra.mutateAsync({
            id: id
        })
        .then(() => refetch())
        .catch((err) => console.log(err))
    }

    return(
        <>
            <Button label="Crear" onClick={() => createUserExtraField()} />
            {usersExtraFieldsData?.map((item) => {
                return( 
                    <div key={`userExtraField-${item.id}`}>
                        <Button label={item.title} onClick={() => goToUserExtraField(item.id)} />
                        <Button label="editar" onClick={() => editUserExtraField(item.id)} />
                        <Button label="Borrar" onClick={() => removeExtraField(item.id)} />
                    </div>
                )
            })}
        </>
    )
}

export default ListUserExtraField;