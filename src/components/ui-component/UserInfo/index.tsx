import { faGear } from "@fortawesome/free-solid-svg-icons";
import NameWithInitial from "../NameWithInitial";
import type { User } from "@prisma/client";
import ButtonCircle from "../ButtonCircle";
import { useRouter } from "next/router";


interface UserInfoProps {
    user: User
}

const UserInfo = ({user} : UserInfoProps) => {

    const router = useRouter();

    const editUserUrl = (id: string) => {
        void router.push(`/users/${id}/edit`)
    }

    return (
        <div className="rounded shadow-md bg-white border p-5 flex flex-row">
            <div className="flex flex-col basis-1/2">
                <div className="">
                    <NameWithInitial classSize= "w-20 h-20 py-5 px-8 text-[24px]" className= "" classNameForName=" text-[26px] pt-8 p-2" name={user.name ?? ' '} onlyInitial={true} key={`user-${user.id}`} />
                </div>
            </div>
            <div className="flex justify-end basis-1/2">
                <ButtonCircle onlyOnceClick={false} icon={faGear} onClick={() => editUserUrl(user.id)} active={false} />
            </div>
        </div>
    );
};

export default UserInfo;