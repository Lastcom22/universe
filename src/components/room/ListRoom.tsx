import { api } from "@/utils/api";
import Loader from "@/components/ui-component/Loader";
import Link from "next/link";


const ListRoom = () => {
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
                {roomsData.map((room) => <li key={`room-${room.id}`}><Link href={`rooms/${room.id}/view`}>{room.name}</Link></li>)}
            </ol>
        </>
    )
};

export default ListRoom;