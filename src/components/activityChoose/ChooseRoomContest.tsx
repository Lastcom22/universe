import { api } from "@/utils/api";
import Loader from "@/components/ui-component/Loader";
import type { RoomProps } from "../room/ViewRoom";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/router";
import { RoomAccess } from "@prisma/client";
import { useTranslations } from "next-intl";
import withLanguage, { type WithLanguageProps } from "@/hof/withLanguage";
import RoomCardChoose from "../ui-component/RoomCard/ChooseRoomCard";


const ChooseRoomContest = ({getLanguageId}: WithLanguageProps) => {
    const router = useRouter();
    const t = useTranslations("RoomList");

    const [currentPage] = useState(parseInt((router.query.page as string) ?? 0));
    const [filter] = useState<RoomAccess>()

    const elementsPerPage = 8;
    
    const { data: roomsData, isLoading } = api.room.getAll.useQuery({
        take: elementsPerPage,
        skip: currentPage * elementsPerPage,
        filter: filter
    });
    const { data: userSession } = useSession();
    const [rooms] = isLoading ? [[], 0] : roomsData ?? [[], 0];

    if (isLoading) {
        return <Loader />;
    }
    if (!roomsData) {
        return null;
    }

    return (
        <div className="w-full max-w-6xl max-sm:max-w-none max-sm:w-80">
           <h2 className="text-2xl mb-6">{t("choose")}</h2>
            <div className="flex flex-col gap-y-8">
                <h2 className="text-xl">{t("room")}</h2>
                <div className="grid gap-x-4 gap-y-12 grid-cols-2 max-sm:grid-cols-1">
                    {rooms.map((room) => {
                        const isDirectAccess = room.access === RoomAccess.DIRECT;
                        const isUserInRoom = room.users && room.users.some((u) => u.id === (userSession?.user.id ?? ''));

                        if (isDirectAccess || isUserInRoom) {
                            return (
                                <RoomCardChoose key={`room-${room.id}`} room={room as RoomProps} getLanguageId={getLanguageId} />
                            );
                        }

                        return null;
                    })}
                </div>

                <h2 className="text-xl">{t("contest")}</h2>
                
            </div>
        </div>
    )
};

export default withLanguage(ChooseRoomContest);