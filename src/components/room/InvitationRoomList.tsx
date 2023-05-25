import { api } from "@/utils/api";
import Loader from "@/components/ui-component/Loader";
import Pagination from "@/components/ui-component/Pagination";
import { useState } from "react";
import { useRouter } from "next/router";
import SelectWithTitle from "../ui-component/SelectWithTitle";
import { RoomAccess } from "@prisma/client";
import { useTranslations } from "next-intl";
import InvitationRoomCard from "../ui-component/InvitationRoomCard";
import { Breadcrumbs } from "@mui/material";
import BreadcrumbsIdea from "../ui-component/Breadcrumbs";

// esa es la lista de las invitaciones


const InvitationRoomList = () => {
    const router = useRouter();
    const t = useTranslations("");

    const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));
    const [filter, setFilter] = useState<RoomAccess>()

    const filterOptions = [
        { value: RoomAccess.INVITATION, text: t("optonsRoomAccess.invitation") },
        { value: RoomAccess.PETITION, text: t("optonsRoomAccess.petition") }
    ]

    const elementsPerPage = 8;

    const { data: invitationsRoomsData, isLoading } = api.invitationRooms.getALL.useQuery({
        take: elementsPerPage,
        skip: currentPage * elementsPerPage
    });

    const [invitationsRooms, totalInvitationsRooms] = isLoading ? [[], 0] : invitationsRoomsData ?? [[], 0];

    if (isLoading) {
        return <Loader />;
    }
    if (!invitationsRoomsData) {
        return null;
    }

    const viewing = elementsPerPage * (currentPage + 1);

    return (
        <div className="w-full max-w-6xl">
            <BreadcrumbsIdea />
            <div className="grid gap-x-4 gap-y-12 grid-cols-2">
                {invitationsRooms.map((invitation) => {
                    return <InvitationRoomCard invitation={invitation}/>
                })}
            </div>
            <div className="flex justify-end mt-5">
                <Pagination
                    viewing={viewing > totalInvitationsRooms ? totalInvitationsRooms : viewing}
                    total={totalInvitationsRooms}
                    elementsPerPage={elementsPerPage}
                    currentPage={currentPage}
                    isFirst={currentPage === 0}
                    isLast={(currentPage + 1) * elementsPerPage >= totalInvitationsRooms}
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
                            const page = tmp * elementsPerPage > totalInvitationsRooms ? totalInvitationsRooms / elementsPerPage - 1 : tmp;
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
                        const page = Math.ceil(totalInvitationsRooms / elementsPerPage) - 1;
                        router.query.page = page.toString();
                        void router.push(router);
                        setCurrentPage(page);
                    }}
                />
            </div>
        </div>
    )
};

export default InvitationRoomList;