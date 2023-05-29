import { api } from "@/utils/api";
import Button from "../ui-component/Button";
import { useRouter } from "next/router";

const ListIdeaExtraField = () => {
    const router = useRouter();

    const { data: ideasExtraFieldsData } = api.ideaExtraField.getAll.useQuery()

    const goToIdeaExtraField = (id: string) => {
        router.push(`/ideaExtraFields/${id}/view`).catch((err) => console.log(err))
    }

    return(
        <>
            {ideasExtraFieldsData?.map((item) => {
                return <Button label={item.title} onClick={() => goToIdeaExtraField(item.id)} />
            })}
        </>
    )
}

export default ListIdeaExtraField;