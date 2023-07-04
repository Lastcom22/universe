import { type ReactElement } from "react";
import AllNotifications from "../../components/notification/AllNofications";
import Layout from "@/layout";


function PageNotifications() {
    return (
        <AllNotifications />
    );
}

PageNotifications.getLayout = function getLayout(PageNotifications: ReactElement) {
    return <Layout>{PageNotifications}</Layout>;
};



export default PageNotifications;


