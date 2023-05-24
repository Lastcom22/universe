import { User, Idea } from "@prisma/client";
import NameWithInitial from "../NameWithInitial";
import { IdeaView } from "../Idea";
import { useTranslations } from 'next-intl';
import Link from "next/link";

interface UserCardProps {
    user: User
}

const UserCard = ({user} : UserCardProps) => {
    const t = useTranslations('ListUser');

    return (
        <>
            <Link href={`users/${user.id}/view`}>
                <div className="rounded bg-white border-2 hover:shadow-md">
                    <div className="p-5 py-5">
                        <NameWithInitial classSize= "w-14 h-14 py-3 px-5 text-[22px]"  classNameForName=" text-[16px] pl-5" name={user.name ?? ' '} onlyInitial={true} key={`user-${user.id}`} />
                    </div>
                    <div className="pl-24">
                        <p className="pb-5">{t("ideas")}</p>
                    </div>
                </div>
            </Link>
        </>
    );
};

export default UserCard;