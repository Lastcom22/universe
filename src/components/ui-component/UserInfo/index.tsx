import { faGear, faUserPlus, faUserMinus } from "@fortawesome/free-solid-svg-icons";
import { type IconProp } from "@fortawesome/fontawesome-svg-core";
import NameWithInitial from "../NameWithInitial";
import type { User, UserDetails, Idea } from "@prisma/client";
import ButtonCircle from "../ButtonCircle";
import ButtonCircleFollower from "../ButtonCircle/ButtonFollower";
import { useRouter } from "next/router";
import { api } from '@/utils/api';
import { useTranslations } from 'next-intl';
import React, { useState } from "react";
import { useSession } from 'next-auth/react';

interface UserInfoProps {
    user: User & {
        details: UserDetails;
        followers?: { follower: User & { ideas: Idea[], details: UserDetails | null; } }[];
    };
}

const UserInfo = ({ user }: UserInfoProps) => {

    const { data: cities } = api.cities.getCityById.useQuery(user?.details?.id ?? '');

    const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' });
    const t = useTranslations('UserInfo');

    const { data: session } = useSession();

    const following = user.followers?.map((followerData) => followerData.follower);

    const [isFollow, setIsFollow] = useState(following?.some((follower) => follower.id === session?.user.id)) ?? false;

    const isUser = user.id === session?.user.id;


    const router = useRouter();

    const saveFn = api.follows.create.useMutation();
    const deleteFollow = api.follows.delete.useMutation();
    //console.log(user)
    const doSave = () => {
        const followerId = session?.user.id ?? '';
        const followingId = user.id;
        saveFn
            .mutateAsync({
                followerId,
                followingId
            })
            .then(() => {
                setIsFollow(!isFollow)
            })
            .catch((err) => {
                console.error(err);
            });
    };

    const deleteFOllow = () => {
        const followerId = session?.user.id ?? '';
        const followingId = user.id;
        deleteFollow
            .mutateAsync({
                followerId,
                followingId
            })
            .then(() => {
                setIsFollow(!isFollow)
            })
            .catch((err) => {
                console.error(err);
            });
    }

    const editUserUrl = (id: string) => {
        void router.push(`/users/${id}/edit`)
    }

    return (
        <div className="rounded shadow-md bg-white border p-5 flex flex-row">
            <div className="flex flex-col w-full">
                <div className="flex w-full sm:mb-0 sm:mr-2">
                    <NameWithInitial withInitialSize="w-auto" classSize="w-20 h-20 py-5 px-8 text-3xl" classNameForName="w-full text-2xl px-1 ml-3 sm:ml-3" name={user.name ?? ' '} onlyInitial={false} key={`user-${user.id}`} />
                    <div className="flex justify-end w-12">
                        {isUser ? (<ButtonCircle ideaCardClass="bg-white text-secondary" onlyOnceClick={false} icon={faGear as IconProp} onClick={() => editUserUrl(user.id)} active={false} />) : !isFollow ? (<ButtonCircleFollower onlyOnceClick={false} icon={faUserPlus as IconProp} onClick={() => doSave()} active={false} tooltip={t('tooltipAdd')} />) : (<ButtonCircleFollower onlyOnceClick={false} icon={faUserMinus as IconProp} onClick={() => deleteFOllow()} active={true} tooltip={t('tooltipDel')} />)}
                    </div>
                </div>
                <div className="absolute top-52 left-32 sm:top-64 sm:left-auto mx-auto sm:ml-24 sm:w-1/4 flex flex-col justify-center sm:justify-normal pb-3">
                    <p className="text-primary label-text-xs">{`${t('member-date')}: ${formatter.format(new Date(user.createdAt as unknown as number))}`}</p>
                    <p className="label-text-xs">{cities?.name ?? ''}</p>
                </div>
            </div>
        </div>
    );
};

export default UserInfo;