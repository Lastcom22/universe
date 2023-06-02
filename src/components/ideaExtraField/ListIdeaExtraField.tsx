import { api } from "@/utils/api";
import Button from "../ui-component/Button";
import { useRouter } from "next/router";

const ListIdeaExtraField = () => {
    const router = useRouter();

    const { data: ideasExtraFieldsData, refetch } = api.ideaExtraField.getAll.useQuery()

    const goToIdeaExtraField = (id: string) => {
        router.push(`/ideaExtraFields/${id}/view`).catch((err) => console.log(err))
    }

    const createIdeaExtraField = () => {
        router.push(`/ideaExtraFields/create`).catch((err) => console.log(err))
    }

    const editIdeaExtraField = (id: string) => {
        router.push(`/ideaExtraFields/${id}/edit`).catch((err) => console.log(err))
    }

    const removeExtra = api.ideaExtraField.delete.useMutation()

    const removeExtraField = async (id: string) => {
        await removeExtra.mutateAsync({
            id: id
        })
        .then(() => refetch())
        .catch((err) => console.log(err))
    }

    return(
        <>
            <Button label="Crear" onClick={() => createIdeaExtraField()} />
            {ideasExtraFieldsData?.map((item) => {
                return (
                <div key={`ideaExraFields-${item.id}`}>
                    <Button label={item.title} onClick={() => goToIdeaExtraField(item.id)} />
                    <Button label="editar" onClick={() => editIdeaExtraField(item.id)} />
                    <Button label="Borrar" onClick={() => removeExtraField(item.id)} />
                </div>
                )
            })}
        </>
    )
}

export default ListIdeaExtraField;