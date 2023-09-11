import { faGear } from "@fortawesome/free-solid-svg-icons";
import { type IconProp } from "@fortawesome/fontawesome-svg-core";
import NameWithInitial from "../NameWithInitial";
import { type User, type UserDetails } from "@prisma/client";
import ButtonCircle from "../ButtonCircle";
import { useRouter } from "next/router";
import { useTranslations } from 'next-intl';
import React from "react";

interface UserInfoProps {
    user: User & {
        details: UserDetails
    }
}

const UserInfo = ({ user }: UserInfoProps) => {
    const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' });
    const t = useTranslations('UserInfo');

    const router = useRouter();

    const editUserUrl = (id: string) => {
        void router.push(`/users/${id}/edit`)
    }

    return (
        <div className="rounded shadow-md bg-white border p-5 flex flex-row">
            <div className="grid grid-cols-2 w-full">
                <div className="flex">
                    <NameWithInitial withInitialSize="w-auto" classSize="w-20 h-20 py-5 px-8 text-3xl" classNameForName="text-2xl px-4 py-2" name={user.name ?? ' '} onlyInitial={false} key={`user-${user.id}`} />
                </div>
                <div className="flex justify-end">
                    <ButtonCircle ideaCardClass="bg-white text-secondary" onlyOnceClick={false} icon={faGear as IconProp} onClick={() => editUserUrl(user.id)} active={false} />
                </div>
                <div className="flex relative pb-3">
                    <p className="absolute bottom-7 left-24 text-primary label-text-xs">{`${t('member-date')}: ${formatter.format(new Date(user.createdAt as unknown as number))}`}</p>
                    <p className="absolute bottom-2 left-24 label-text-xs">{user.details.country}</p>
                </div>
            </div>
        </div>
    );
};

export default UserInfo;