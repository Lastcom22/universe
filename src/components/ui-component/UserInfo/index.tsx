import { faGear } from "@fortawesome/free-solid-svg-icons";
import NameWithInitial from "../NameWithInitial";
import type { User } from "@prisma/client";
import ButtonCircle from "../ButtonCircle";
import { useRouter } from "next/router";

const UserInfo = ({user} : {user: User}) => {

    const router = useRouter();

    const editUserUrl = (id: string) => {
        void router.push(`/users/${id}/edit`)
    }

    return (
        <div className="rounded shadow-md bg-white border p-5 flex flex-row">
            <div className="flex flex-row w-1/2">
                <div className="flex w-full">
                    <NameWithInitial withInitialSize="w-auto" classSize= "w-20 h-20 py-5 px-8 text-3xl" classNameForName="text-2xl p-2 pt-5" name={user.name ?? ' '} onlyInitial={false} key={`user-${user.id}`} />
                </div>
            </div>
            {/* --- MOAR INFO --- */}
            <div className="flex justify-end w-1/2">
                <ButtonCircle onlyOnceClick={false} icon={faGear} onClick={() => editUserUrl(user.id)} active={false} />
            </div>
        </div>
    );
};

export default UserInfo;