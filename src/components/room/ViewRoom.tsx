import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import RoomDetail from '@/components/ui-component/RoomDetail';
import RoomSideBar from '@/components/ui-component/RoomSideBar';
import { useRouter } from "next/router";
import { api } from "@/utils/api";
import { Room, User, Contest } from '@prisma/client';
import Loader from '@/components/ui-component/Loader';
import { IdeaView } from '@/components/ui-component/Idea';
import SearchList from '@/components/ui-component/SearcherIdea/SearchList';
import PresentContestComponent from '../ui-component/Contest/PresentContestComponent';
import { useTranslations } from 'next-intl';

export type RoomProps = Room & {
    ideas: IdeaView[],
    users: User[],
    contest: Contest[]
}

const ViewRoom = ({ toggleToast }: WithSnackbarProps) => {
    const router = useRouter();
    const t = useTranslations("ViewRoom");
    

    const roomId = router.query.id as string
    const { data: lifeCycleGroupData } = api.lifeCycleGroup.getAll.useQuery();
    const { data: roomData, isLoading, refetch } = api.room.get.useQuery({ id: roomId });

    if (isLoading) {
        return <Loader />;
    }
    if (!roomData) {
        toggleToast(t("toogletoast"));
        return null;
    }

    return (
        <>
            <div className="flex w-full max-w-6xl flex-col">
                <div className="mb-5 flex flex-row">
                    <RoomDetail room={roomData} />
                    <RoomSideBar room={roomData} refetchDataRoom={refetch} />
                </div>
                <div className='mt-14'>
                    <div className='my-6'>
                        <h2>{t("sidebar.ideas")}</h2>
                        {roomData.ideas &&
                            <SearchList filteredIdeas={roomData.ideas} lifeCycleGroupData={lifeCycleGroupData} />
                        }
                    </div>
                 </div>
            </div>
        </>
    );
};

export default withSnackbar(ViewRoom);