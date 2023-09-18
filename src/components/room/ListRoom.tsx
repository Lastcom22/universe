import { api } from "@/utils/api";
import Loader from "@/components/ui-component/Loader";
import RoomCard from "@/components/ui-component/RoomCard";
import type { RoomProps } from "./ViewRoom";
import Pagination from "@/components/ui-component/Pagination";
import { useState } from "react";
import { useRouter } from "next/router";
import SelectWithTitle from "../ui-component/SelectWithTitle";
import { RoomAccess } from "@prisma/client";
import { useTranslations } from "next-intl";
import withLanguage, { type WithLanguageProps } from "@/hof/withLanguage";
import Button from '@/components/ui-component/Button';
import Link from "next/link";

const ListRoom = ({ getLanguageId }: WithLanguageProps) => {
    const router = useRouter();
    const t = useTranslations("RoomList");

    const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));
    const [filter, setFilter] = useState<RoomAccess>()

    const { data: invitationsListData } = api.invitationRooms.getALL.useQuery({})

    const filterOptions = [
        { value: RoomAccess.DIRECT, text: t("optonsRoomAccess.direct") },
        { value: RoomAccess.INVITATION, text: t("optonsRoomAccess.invitation") },
        { value: RoomAccess.PETITION, text: t("optonsRoomAccess.petition") }
    ]

    const elementsPerPage = 8;

    const { data: roomsData, isLoading } = api.room.getAll.useQuery({
        take: elementsPerPage,
        skip: currentPage * elementsPerPage,
        filter: filter
    });

    const [rooms, totalRooms] = isLoading ? [[], 0] : roomsData ?? [[], 0];
    const [invitationList] = isLoading ? [[], 0] : invitationsListData ?? [[], 0]

    if (isLoading) {
        return <Loader />;
    }
    if (!roomsData) {
        return null;
    }

    const viewing = elementsPerPage * (currentPage + 1);

    return (
        <div className="w-full max-w-6xl max-sm:max-w-none max-sm:w-80">
            <SelectWithTitle
                title={t("filterOfPolicyAccess")}
                label={t("filterOfPolicyAccess")}
                onChange={(val) => setFilter(val as RoomAccess)}
                value={filter}
                key="filter-room"
                id="1"
                required={false}
                options={filterOptions}
            />
            <div className="grid gap-x-4 gap-y-12 grid-cols-2 max-sm:grid-cols-1">
                {rooms.map((room) => {
                    const invitationsOfRoom = invitationList?.filter((invitation) => invitation.roomId === room.id)
                    return <RoomCard key={`room-${room.id}`} room={room as RoomProps} invitations={invitationsOfRoom} getLanguageId={getLanguageId} />
                })}
            </div>
            <div className='w-full flex justify-end'>
                <Link href={'/rooms/create'}>
                    <Button label={t('buttonLink')} classButton='text-white my-4 ' />
                </Link>
            </div>
            <div className="flex justify-end mt-5">
                <Pagination
                    viewing={viewing > totalRooms ? totalRooms : viewing}
                    total={totalRooms}
                    elementsPerPage={elementsPerPage}
                    currentPage={currentPage}
                    isFirst={currentPage === 0}
                    isLast={(currentPage + 1) * elementsPerPage >= totalRooms}
                    goToPage={(pageNum: number) => () => {
                        router.query.page = pageNum.toString();
                        void router.push(router);
                        setCurrentPage(pageNum);
                    }}
                    prevPage={() =>
                        setCurrentPage((prev) => {
                            const tmp = prev - 1;
                            const page = tmp < 0 ? 0 : tmp;
                            router.query.page = page.toString();
                            void router.push(router);
                            return page;
                        })
                    }
                    nextPage={() =>
                        setCurrentPage((prev) => {
                            const tmp = prev + 1;
                            const page = tmp * elementsPerPage > totalRooms ? totalRooms / elementsPerPage - 1 : tmp;
                            router.query.page = page.toString();
                            void router.push(router);
                            return page;
                        })
                    }
                    firstPage={() => {
                        router.query.page = '0';
                        void router.push(router);
                        setCurrentPage(0);
                    }}
                    lastPage={() => {
                        const page = Math.ceil(totalRooms / elementsPerPage) - 1;
                        router.query.page = page.toString();
                        void router.push(router);
                        setCurrentPage(page);
                    }}
                />
            </div>
        </div>
    )
};

export default withLanguage(ListRoom);