import type { User, Idea, UserDetails } from "@prisma/client";
import NameWithInitial from "../NameWithInitial";
import { useTranslations } from 'next-intl';
import Link from "next/link";
import React from "react";
import { api } from "@/utils/api";

export interface UserCardProps {
    user: User & {
        ideas: Idea[];
        details: UserDetails | null;
    }
}

const UserCard = ({ user }: UserCardProps) => {
    const t = useTranslations('ListUser');
    const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' });
    const { data: cities } = api.cities.getCityById.useQuery(user.details?.id ?? '');
    const imageUser = user.details?.image ?? user.image;

    return (
        <>
            <Link href={`/users/${user.id}/view`}>
                <div className="rounded bg-white border-2 hover:shadow-md relative py-8 px-3">
                    <div>
                        <NameWithInitial image={imageUser} classSize={`w-16 h-16 ${!imageUser ? 'py-3 px-5': ''} text-2xl text-3xl`} classNameForName=" text-base absolute top-3 left-24 w-40 pt-1 truncate ..." name={user.details?.firstName ?? user.name ?? ''} key={`user-${user.id}`} />
                        <div className="label-text-xs text-primary absolute top-12 left-24">
                            {`${t('member-date')}: ${formatter.format(new Date(user.createdAt as unknown as number))}`}
                        </div>
                    </div>
                    <hr className="w-1/2 absolute left-24 top-16 mt-2" />
                    <div className="">
                        <p className="absolute bottom-8 left-24 label-text-xs">{cities?.name ?? ''}</p>
                        <p className="absolute left-24 bottom-3">{t("ideas")}{user.ideas?.length ?? '0'}</p>
                    </div>
                </div>
            </Link>
        </>
    );
};

export default UserCard;