import { api } from "@/utils/api";
import Button from "../ui-component/Button";
import { useRouter } from "next/router";

const ListUserExtraField = () => {
    const router = useRouter();

    const { data: usersExtraFieldsData } = api.userExtraField.getAll.useQuery()

    const goToUserExtraField = (id: string) => {
        router.push(`/userExtraFields/${id}/view`).catch((err) => console.log(err))
    }

    return(
        <>
            {usersExtraFieldsData?.map((item) => {
                return <Button label={item.title} onClick={() => goToUserExtraField(item.id)} />
            })}
        </>
    )
}

export default ListUserExtraField;