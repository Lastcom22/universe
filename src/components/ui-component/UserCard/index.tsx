import type { User, Idea, UserDetails } from "@prisma/client";
import NameWithInitial from "../NameWithInitial";
import { useTranslations } from 'next-intl';
import Link from "next/link";
import React from "react";

export interface UserCardProps {
    user: User & {
        ideas: Idea[];
        details: UserDetails;
    }
}

const UserCard = ({ user }: UserCardProps) => {
    const t = useTranslations('ListUser');
    const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' });

    return (
        <>
            <Link href={`users/${user.id}/view`}>
                <div className="rounded bg-white border-2 hover:shadow-md relative">
                    <div className="p-3 py-2">
                        <NameWithInitial classSize="w-16 h-16 py-4 px-6 text-2xl mt-5" classNameForName=" text-base absolute top-3 left-24 w-40 truncate ..." name={user.name ?? ' '} key={`user-${user.id}`} />
                        <div className="text-xs text-primary absolute top-12 left-24">
                            {`${t('member-date')}: ${formatter.format(new Date(user.createdAt as unknown as number))}`}
                        </div>
                    </div>
                    <hr className="w-1/2 absolute left-24 top-16 mt-2" />
                    <div className="pl-24">
                        <p className="absolute bottom-12 left-24 label-text-xs">{user.details?.country}</p>
                        <p className="pb-5">{t("ideas")}{user.ideas?.length ?? '0'}</p>
                    </div>
                </div>
            </Link>
        </>
    );
};

export default UserCard;