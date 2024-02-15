import ChooseRoomContest from "@/components/activityChoose/ChooseRoomContest";
import Layout from "@/layout";
import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";

function Page() {
    return <ChooseRoomContest/>
}

Page.getLayout = function getLayout(page: ReactElement) {
    return <Layout requiredUser>{page}</Layout>
};

Page.messages = ['ChooseActivity', 'Pagination', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
    const messages = await getUserLocaleMessages(context, Page.messages);

    return {
        props: {
            messages
        }
    };
}
