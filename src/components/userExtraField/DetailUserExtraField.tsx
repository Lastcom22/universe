import { api } from "@/utils/api";
import { useRouter } from "next/router";
import Button from "../ui-component/Button";

const DetailUserExtraField = () => {
    const router = useRouter();
    const userExtraFieldId = router.query.id as string;

    const editUserExtraField = (id: string) => {
        router.push(`/userExtraFields/${id}/edit`)
    }

    const { data: userExtraFieldData } = api.userExtraField.get.useQuery({id: userExtraFieldId})

    return(
        <>
            {userExtraFieldData?.title}
            <Button label="editar" onClick={() => editUserExtraField(userExtraFieldId)} />
        </>
    )
}

export default DetailUserExtraField;