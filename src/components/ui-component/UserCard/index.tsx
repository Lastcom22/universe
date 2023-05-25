import type { User, Idea } from "@prisma/client";
import NameWithInitial from "../NameWithInitial";
import { useTranslations } from 'next-intl';
import Link from "next/link";
import React from "react";

export interface UserCardProps {
    user: User & { ideas: Idea[] }
}

const UserCard = ({ user }: UserCardProps) => {
    const t = useTranslations('ListUser');

    return (
        <>
            <Link href={`users/${user.id}/view`}>
                <div className="rounded bg-white border-2 hover:shadow-md relative">
                    <div className="p-4 py-3">
                        <NameWithInitial classSize="w-16 h-16 py-4 px-6 text-2xl" classNameForName=" text-base pl-5" name={user.name ?? ' '} onlyInitial={true} key={`user-${user.id}`} />
                        <hr className="w-1/2 absolute left-24 top-16" />
                    </div>
                    <div className="pl-24">
                        <p className="pb-5">{t("ideas")}{user.ideas?.length ?? '0'}</p>
                    </div>
                </div>
            </Link>
        </>
    );
};

export default UserCard;