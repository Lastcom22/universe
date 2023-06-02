import { api } from "@/utils/api";
import { useRouter } from "next/router";
import Button from "../ui-component/Button";

const DetailIdeaExtraField = () => {
    const router = useRouter();
    const ideaExtraFieldId = router.query.id as string;

    const editIdeaExtraField = (id: string) => {
        router.push(`/ideaExtraFields/${id}/edit`).catch((err) => console.log(err))
    }

    const { data: IdeaExtraFieldData, refetch } = api.ideaExtraField.get.useQuery({id: ideaExtraFieldId})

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
            {IdeaExtraFieldData?.title}
            <Button label="editar" onClick={() => editIdeaExtraField(ideaExtraFieldId)} />
            <Button label="Borrar" onClick={() => removeExtraField(ideaExtraFieldId).catch((err) => console.log(err))} />
        </>
    )
}

export default DetailIdeaExtraField;