import withSnackbar, { WithSnackbarProps } from "@/hoc/withSnackbar";
import withUploadFile, { WithUploadFileProps } from "@/hof/withUploadFile";
import { api } from "@/utils/api";
import Loader from "../ui-component/Loader";
import Link from "next/link";


const ListRoom = ({ toggleToast, uploadFn }: WithSnackbarProps & WithUploadFileProps) => {
    const { data: roomsData, isLoading } = api.room.getAll.useQuery();

    if (isLoading) {
        return <Loader />;
    }
    if (!roomsData) {
        return null;
    }

    return (
        <>
            <ol>
                {roomsData.map((room) => <li><Link href={`rooms/${room.id}/view`}>{room.name}</Link></li>)}
            </ol>
        </>
    )
};

export default withSnackbar(withUploadFile(ListRoom));