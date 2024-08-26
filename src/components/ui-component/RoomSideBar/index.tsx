/* eslint-disable react-hooks/exhaustive-deps */
import { faPencil, faLightbulb, faUsers, faTrophy, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { type AutocompleteRenderInputParams, TextField, Tooltip } from '@mui/material';
import { useTranslations } from 'next-intl';
import ButtonCircle from '@/components/ui-component/ButtonCircle';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';
import { useRouter } from 'next/router';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import type { RoomProps } from '@/components/room/ViewRoom';
import NameWithInitial from '@/components/ui-component/NameWithInitial';
import AutocompleteWithTitle, { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import { type SyntheticEvent, useCallback, useMemo, useState, useRef } from 'react';
import { api } from '@/utils/api';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import { type WithLanguageProps } from '@/hof/withLanguage';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import { type EdgeConfig } from '@/types/edge_config';
import NameUser from '@/utils/formatUserName/nameFormat';
import ModalConfirmationDelete from '../ModalConfirmationDelete';


type FilterType = {
  OR?: Array<{
    name?: { contains: string; mode: 'insensitive' };
    email?: { contains: string; mode: 'insensitive' };
    details?: {
      OR?: Array<{ firstName?: { contains: string; mode: 'insensitive' } } | { firstLastName?: { contains: string; mode: 'insensitive' } }>;
    };
  }>;
};

const RoomSideBar = ({
  room,
  setting,
  refetchDataRoom,
  toggleToast,
  getLanguageId,
  checkPermission,
  sendNotifications
}: { room: RoomProps; setting: EdgeConfig; refetchDataRoom: () => Promise<void> } & WithSnackbarProps &
  WithLanguageProps &
  WithPermissionProps &
  WithNotificationProps) => {
  const t = useTranslations('ViewRoom');
  const router = useRouter();
  const { data: dataUser } = useSession();

  const [filtersUser, setFiltersUser] = useState<FilterType>({});

  //settings 

  const { data: usersData } = api.users.getAll.useQuery({ where: filtersUser, take: 4 });
  const addParticipantsToRoom = api.room.addParticipants.useMutation();
  const leaveRoom = api.room.leaveRoom.useMutation();
  const deleteMutation = api.room.delete.useMutation();

  const [autoCompleteValueParticipants, setAutoCompleteValueParticipants] = useState<AutocompleteInput[]>([]);
  const [loading, setLoading] = useState(false);
  const dialogRef = useRef();

  const language = getLanguageId();
  const [open, setOpen] = useState(false);


  const isAllowed = checkPermission('create_room');

  const deleteParticipants = useCallback((val: AutocompleteInput) => {
    setAutoCompleteValueParticipants((autoCompleteValue) => autoCompleteValue.filter((filterAuthors) => val.id !== filterAuthors.id));
  }, []);

  const goToCreateIdea = () => {
    void router.push({
      pathname: '/ideas/create',
      query: { roomId: room.id }
    });
  };

  const handleClose = () => {
    setOpen(false);
  };

  const userId = dataUser?.user.id;

  const optionsParticipants = useMemo(() => {
    return (
      usersData?.[0].map((option) => {
          return { id: option.id, label: option.email ?? '' };
        }) ?? []
    );
  }, [userId, usersData]);

  const handleChangeFilter = (event: SyntheticEvent, value: string) => {
    const newFilters: FilterType = {
      OR: [
        {
          name: { contains: value, mode: 'insensitive' }
        },
        {
          email: { contains: value, mode: 'insensitive' }
        },
        {
          details: {
            OR: [{ firstName: { contains: value, mode: 'insensitive' } }, { firstLastName: { contains: value, mode: 'insensitive' } }]
          }
        }
      ]
    };
    setFiltersUser(newFilters);
  };


  const updateRoom = () => {
    addParticipantsToRoom.reset();
    setLoading(true);

    addParticipantsToRoom
      .mutateAsync({
        id: room.id,
        participants: autoCompleteValueParticipants.map((user) => user.id)
      })
      .then((val) => {
        toggleToast(t('room_member_added'), 'success');
        return val;
      })
      .then((val) => {
        sendNotifications();
        refetchDataRoom().catch((err) => console.log(err));
        return val;
      })
      .catch((err) => console.log(err))
      .finally(() => setLoading(false));
  };

  const doDelete = () => {
    deleteMutation
      .mutateAsync({ id: room.id })
      .then(() => {
        void router.push({
          pathname: '/rooms',
          query: { roomId: room.id }
        });
      })
      .catch((err) => console.log(err));
  };

  const updateLeaveRoom = () => {
    setLoading(true);

    leaveRoom
      .mutateAsync({
        id: room.id,
        user: dataUser?.user.id ?? ''
      })
      .then((val) => {
        toggleToast(t('room_left'), 'success');
        return val;
      })
      .then((val) => {
        sendNotifications();
        refetchDataRoom().catch((err) => console.log(err));
        return val;
      })
      .then(() => router.push('/rooms'))
      .catch((err) => {
        console.log(err);
        toggleToast(t('error_update_room'));
      })
      .finally(() => setLoading(false));
  };

  return (
    <>
      <div className="flex w-1/4 flex-col rounded pb-8 pt-5 max-sm:w-full">
      <ModalConfirmationDelete
            ref={dialogRef}
            open={open}
            closeModal={handleClose}
            onConfirm={doDelete}
            messageDialog={t('modalDelete.messageDialog')}
            textButton={t('modalDelete.textButton')}
          />
        <div className={`mb-7 flex justify-end  ${!isAllowed ? 'mt-6 pt-4' : ''}`}>
          {isAllowed && (
            <>
              <Tooltip title="Edit room">
                <Link href={`/rooms/${room.id}/update`}>
                  <ButtonCircle
                    ideaCardClass="bg-white text-secondary hover:shadow-xl hover:bg-secondary hover:text-white"
                    onlyOnceClick={false}
                    ideaViewClass
                    icon={faPencil as IconProp}
                    active={false}
                  />
                </Link>
              </Tooltip>
              <ButtonCircle
                ideaCardClass="bg-white text-secondary hover:shadow-xl hover:bg-secondary hover:text-white"
                onlyOnceClick={false}
                ideaViewClass
                icon={faTrash as IconProp}
                active={false}
                onClick={() => setOpen(true)}
              />
            </>
          )}
        </div>
        {room.freeIdeation && (
          <div className="mb-3">
            <Button
              classButton="w-full text-white"
              onClick={() => {
                goToCreateIdea();
              }}
              label={t('button')}
            />
          </div>
        )}
        <div className="flex flex-row rounded bg-white px-3 py-3 shadow-md">
          <h4>
            <FontAwesomeIcon icon={faLightbulb as IconProp} size="xs" className="mr-1" />
            {t('sidebar.ideas')} <span className="text-primary"> {room._count?.ideas ?? 0} </span>
          </h4>
        </div>
        <div className="mt-5 rounded bg-white shadow-md">
          <div className="px-3 py-3">
            <h4>
              <FontAwesomeIcon icon={faUsers as IconProp} size="xs" className="mr-1" />
              {t('sidebar.users')} {room._count?.users ?? 0}
            </h4>
            <div className="flex flex-col gap-2 pt-3">
              {room.users.slice(0, 3).map((user) => {
                const imageUser = user.details?.image ?? user.image;
                return (
                  <>
                    <div key={user.id} className="flex flex-row max-sm:flex-wrap">
                      <div className="m-1 rounded-full bg-primary text-center text-white ">
                        <NameWithInitial
                          image={imageUser}
                          onlyInitial={true}
                          name={NameUser(user, setting)}
                          classSize={`${!imageUser ? 'px-3 py-2' : ''} h-10 w-10`}
                        />
                      </div>
                      <div className="ml-2 flex items-center text-sm">{NameUser(user, setting)}</div>
                    </div>
                  </>
                );
              })}
            </div>
          </div>
          <div className="flex justify-end border-t-2 border-t-slate-200 bg-neutral-100 px-3 py-2 text-sm">
            <Link className="text-secondary" href={`/rooms/${room.id}/listUsers`}>
              <span>{t('sidebar.see-all')}</span>
            </Link>
          </div>
        </div>
        {isAllowed && (
          <div className="mt-5 rounded bg-white shadow-md">
            <div className="px-3 py-2">
              <div className="w-full">
                <AutocompleteWithTitle
                  title={t('sidebar.addPartitcipantsTitle')}
                  id="room-members"
                  value={autoCompleteValueParticipants}
                  onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
                    setAutoCompleteValueParticipants(value as AutocompleteInput[]);
                  }}
                  onDelete={deleteParticipants}
                  multiple={true}
                  onInputChange={handleChangeFilter}
                  options={optionsParticipants}
                  renderInput={(params: AutocompleteRenderInputParams) => (
                    <TextField {...params} label={t('sidebar.addPartitcipantsSubtitle')} />
                  )}
                  containerClassName=""
                  subtitle={t('sidebar.addPartitcipantsDescription')}
                />
              </div>
              <div className="flex justify-end">
                <Button
                  classButton="w-24 max-sm:flex justify-center items-center"
                  label={t('sidebar.addParticipant')}
                  disabled={loading}
                  onClick={() => {
                    updateRoom();
                    setAutoCompleteValueParticipants([] as AutocompleteInput[]);
                  }}
                />
              </div>
            </div>
            <div className="mt-3 flex justify-end border-t-2 border-t-slate-200 bg-neutral-100 px-2  py-2 text-sm text-white">
              <Link href={`/rooms/${room.id}/awaitingRequests`} className="text-secondary">
                {t('sidebar.requests')}
              </Link>
            </div>
          </div>
        )}
        {room.contest?.length > 0 && (
          <div className="mt-3 rounded bg-white px-3 py-3 shadow-md">
            <div className="align-center flex flex-row">
              <h4>
                <FontAwesomeIcon icon={faTrophy as IconProp} size="xs" className="mr-1" />
              </h4>
              <h4>{t('sidebar.contest')}</h4>
            </div>
            {room.contest.map((contest) => {
              const contestInfo = contest.contestInfo.find((x) => x.languageId === language) || contest.contestInfo[0];
              return (
                <Link key={`contest-${contest.id}`} href={`/contests/${contest.id}/view`}>
                  <div className="mb-4 items-center rounded border bg-white p-4 shadow-md hover:shadow-xl">
                    <Image
                      alt={contestInfo?.title ?? ''}
                      src={contest?.image || '/assets/images/contest-r1280x448.png'}
                      width={100}
                      className="mx-auto mb-3"
                      height={100}
                    />
                    <div className="flex justify-center">
                      <HTMLEllipsis
                        unsafeHTML={contestInfo?.title}
                        maxLine={3}
                        ellipsis="..."
                        basedOn="letters"
                        className="text-xs font-bold"
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
        <div className="mt-5 flex justify-end">
          <Button label={t('sidebar.leaveRoom')} classButton="text-white" onClick={() => updateLeaveRoom()} />
        </div>
      </div>
    </>
  );
};

export default withSnackbar(withPermission(withNotification(RoomSideBar)));
