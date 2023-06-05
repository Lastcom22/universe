import { api } from "@/utils/api";
import Button from "../ui-component/Button";
import { useRouter } from "next/router";
import withPermission, { WithPermissionProps } from "@/hof/withPermission";
import NotAuthorized from "../ui-component/NotAuthorized";

const ListIdeaExtraField = ({ checkPermission } : WithPermissionProps) => {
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

  const isAllowed = checkPermission('view_idea_extra_field');

    return(
        <>
            {!isAllowed && <NotAuthorized />}
            {isAllowed && (
                <div className="flex h-full w-4/6 max-w-6xl flex-col gap-6 rounded-xl bg-white p-10 pt-10 drop-shadow-lg">
                    <h1 className="mb-10 text-center text-6xl text-teal-600">Ideas extra fields</h1>
                    <Button classButton="text-white" label="Crear" onClick={() => createIdeaExtraField()} />
                    {ideasExtraFieldsData?.map((item) => {
                        return (
                            <div className="flex justify-center gap-4" key={`ideaExraFields-${item.id}`}>
                                <Button classButton="text-white" label={item.title} onClick={() => goToIdeaExtraField(item.id)} />
                                <Button classButton="text-white" label="editar" onClick={() => editIdeaExtraField(item.id)} />
                                <Button classButton="text-white" label="Borrar" onClick={() => removeExtraField(item.id)} />
                            </div>
                        )
                    })}
                </div>
            )}
        </>
    )
}

export default withPermission(ListIdeaExtraField);