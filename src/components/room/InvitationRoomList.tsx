import { api } from "@/utils/api";
import Loader from "@/components/ui-component/Loader";
import Pagination from "@/components/ui-component/Pagination";
import { useState } from "react";
import { useRouter } from "next/router";
import InvitationRoomCard from "../ui-component/InvitationRoomCard";
import BreadcrumbsIdea from "../ui-component/Breadcrumbs";
import { useTranslations } from "next-intl";


const InvitationRoomList = () => {
    const router = useRouter();
    const t = useTranslations('ListRoomInvitation')

    const [currentPage, setCurrentPage] = useState(parseInt((router.query.page as string) ?? 0));

    const elementsPerPage = 8;

    const { data: invitationsRoomsData, isLoading, refetch } = api.invitationRooms.getALL.useQuery({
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
            <h2 className="mb-5">{t('roomRequests')}</h2>
            <div className="grid gap-4 grid-cols-4">
                {invitationsRooms.map((invitation) => {
                    return <InvitationRoomCard key={`invitation-${invitation.id}`} invitation={invitation} refetch={()=>refetch()}/>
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