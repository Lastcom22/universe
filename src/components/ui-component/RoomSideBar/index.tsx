import { faPencil, faLightbulb, faUsers, faTrophy } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { type AutocompleteRenderInputParams, TextField, Tooltip } from "@mui/material";
import { useTranslations } from 'next-intl';
import ButtonCircle from '@/components/ui-component/ButtonCircle';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';
import { useRouter } from 'next/router';
import type { RoomProps } from '@/components/room/ViewRoom';
import NameWithInitial from '@/components/ui-component/NameWithInitial'
import AutocompleteWithTitle, { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import { type SyntheticEvent, useCallback, useMemo, useState } from 'react';
import { api } from '@/utils/api';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import { type WithLanguageProps } from '@/hof/withLanguage';


const RoomSideBar = ({ room, refetchDataRoom, toggleToast, getLanguageId }: { room: RoomProps, refetchDataRoom: () => Promise<void> } & WithSnackbarProps & WithLanguageProps) => {
    const t = useTranslations('ViewRoom');
    const router = useRouter()
    const { data: dataUser } = useSession();

    const { data: usersData } = api.users.getAll.useQuery()
    const addParticipantsToRoom = api.room.addParticipants.useMutation()
    const leaveRoom = api.room.leaveRoom.useMutation()

    const [autoCompleteValueParticipants, setAutoCompleteValueParticipants] = useState<AutocompleteInput[]>([])
    const [loading, setLoading] = useState(false);
    const [seeAllMembers, setSeeAllMembers] = useState(false);

    const language = getLanguageId();

    const deleteParticipants = useCallback((val: AutocompleteInput) => {
        setAutoCompleteValueParticipants((autoCompleteValue) => autoCompleteValue.filter((filterAuthors) => val.id !== filterAuthors.id))
    }, [])

    const goToCreateIdea = () => {
        void router.push({
            pathname: '/ideas/create',
            query: { roomId: room.id }
        })
    }

    const optionsParticipants = useMemo(() => {
        return (
            usersData?.[0].map((option) => {
                return { id: option.id, label: option.email ?? '' };
            }) ?? []
        );
    }, [usersData]);


    const updateRoom = () => {
        addParticipantsToRoom.reset();
        setLoading(true);

        addParticipantsToRoom.mutateAsync({
            id: room.id,
            participants: autoCompleteValueParticipants.map((user) => user.id)
        })
            .then((val) => { toggleToast(t('room_member_added'), 'success'); return val })
            .then((val) => { refetchDataRoom().catch(err => console.log(err)); return val })
            .catch((err) => console.log(err))
            .finally(() => setLoading(false))
    }

    console.log({ toggleToast })


    const updateLeaveRoom = () => {
        setLoading(true);

        leaveRoom.mutateAsync({
            id: room.id,
            user: dataUser?.user.id ?? ''
        })
            .then((val) => { toggleToast(t('room_left'), 'success'); return val; })
            .then((val) => { refetchDataRoom().catch(err => console.log(err)); return val; })
            .then(() => router.push('/rooms'))
            .catch((err) => { console.log(err); toggleToast(t("error_update_room")) })
            .finally(() => setLoading(false))
    }

    return (
        <>
            <div className="flex w-1/4 rounded flex-col pt-5 pb-8 max-sm:w-full flex-row">
                <div className='flex justify-end mb-7'>
                    <Tooltip title="edit room">
                        <Link href={`/rooms/${room.id}/update`}>
                            <ButtonCircle ideaCardClass="bg-white text-secondary" onlyOnceClick={false} icon={faPencil as IconProp} active={false} />
                        </Link>
                    </Tooltip>
                </div>
                <div>
                    <Button classButton="w-full text-white" onClick={() => { goToCreateIdea() }} label={t('button')} />
                </div>
                <div className='rounded flex flex-row shadow-md bg-white mt-3 px-3 py-3'>
                    <h4>
                        <FontAwesomeIcon icon={faLightbulb as IconProp} size="xs" className='mr-1' />
                        {t('sidebar.ideas')} <span className="text-primary"> {room.ideas.length} </span>
                    </h4>
                </div>
                <div className='rounded shadow-md bg-white mt-3'>
                    <div className="px-3 py-3">
                        <h4>
                            <FontAwesomeIcon icon={faUsers as IconProp} size="xs" className='mr-1' />
                            {t('sidebar.users')} {room.users.length}
                        </h4>
                        <div className='flex flex-col gap-2 pt-3'>
                            {!seeAllMembers && room.users.slice(0, 3).map((user) => {
                                return <NameWithInitial name={user.name ?? ''} key={`user-${user.id}`} />
                            })}
                            {seeAllMembers && room.users.map((user) => {
                                return <NameWithInitial name={user.name ?? ''} key={`user-${user.id}`} />
                            })}
                        </div>
                    </div>
                    <div className="bg-gray-200 text-[14px] flex justify-end px-3 py-3">
                        <Button onClick={() => setSeeAllMembers(prev => !prev)} classButton='text-secondary' label={seeAllMembers ? t('sidebar.see-less') : t('sidebar.see-all')} />
                    </div>
                </div>
                <div className='rounded shadow-md bg-white mt-3'>
                    <div className="px-3 ">
                        <div className='w-full'>
                            <AutocompleteWithTitle
                                title={t('sidebar.addPartitcipantsTitle')}
                                id="room-members"
                                value={autoCompleteValueParticipants}
                                onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
                                    setAutoCompleteValueParticipants(value as AutocompleteInput[]);
                                }}
                                onDelete={deleteParticipants}
                                multiple={true}
                                options={optionsParticipants}
                                renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('sidebar.addPartitcipantsSubtitle')} />}
                                containerClassName=""
                                subtitle={t('sidebar.addPartitcipantsDescription')}
                            />
                        </div>
                        <div className='flex justify-end'>
                            <Button
                                classButton="w-32 text-white max-sm:flex justify-center items-center w-full"
                                label={t("sidebar.addParticipant")}
                                disabled={loading}
                                onClick={() => {
                                    updateRoom();
                                    setAutoCompleteValueParticipants([] as AutocompleteInput[])
                                }}
                            />
                        </div>
                    </div>
                    <div className="bg-gray-200 text-[14px] flex justify-end  mt-3 px-3 py-3">
                        <Link href={'#'} className='text-secondary'>{t('sidebar.requests')}</Link>
                    </div>
                </div>
                {room.contest?.length > 0 &&
                    <div className='rounded shadow-md bg-white mt-3 px-3 py-3'>
                        <div className='flex flex-row align-center'>
                            <h4><FontAwesomeIcon icon={faTrophy as IconProp} size="xs" className='mr-1' /></h4>
                            <h4>{t('sidebar.contest')}</h4>
                        </div>
                        {room.contest.map((contest) => {
                            const contestInfo = contest.contestInfo.find((x) => x.languageId === language) || contest.contestInfo[0]
                            return (
                                <div key={`contest-${contest.id}`}>
                                    <Image alt={contestInfo?.title ?? ''} src={contest?.image ?? ''} width={100} height={100} />
                                    <h4> {contestInfo?.title} </h4>
                                </div>
                            )
                        })}
                    </div>
                }
                <div className='mt-2 flex justify-end'>
                    <Button label={t('sidebar.leaveRoom')} classButton='text-white' onClick={() => updateLeaveRoom()} />
                </div>
            </div>
        </>
    )
};

export default withSnackbar(RoomSideBar);