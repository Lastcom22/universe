import { faPencil, faLightbulb, faUsers } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Tooltip } from "@mui/material";
import { useTranslations } from 'next-intl';
import ButtonCircle from '../ButtonCircle';
import Button from '@/components/ui-component/Button';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { RoomProps } from '@/components/room/ViewRoom';


const RoomSideBar = ({room} : {room: RoomProps}) => {
    const t = useTranslations('RoomSideBar');
    const router = useRouter()

    const goToCreateIdea = () => {
        //TODO pass id of room
        void router.push(`/ideas/create`)
    }

    return (
        <>
            <div className="flex w-1/4 rounded flex-col pt-5 pb-8">
                <div className='flex justify-end mb-5'>
                <Tooltip title="edit room">
                    <Link href={'/rooms/create'}>
                        <ButtonCircle onlyOnceClick={false} icon={faPencil} active={false} />
                    </Link>
                </Tooltip>
                </div>
                <div>
                    <Button classButton="w-full text-white" onClick={() => {goToCreateIdea()}} label={t('button')} />
                </div>
                <div className='rounded shadow-md bg-white mt-3 px-2'>
                    <h3>
                    <FontAwesomeIcon icon={faLightbulb} size="xs" />
                    Ideas {room.ideas.length}</h3>
                </div>
                <div className='rounded shadow-md bg-white mt-3 px-2'>
                    <h4>
                    <FontAwesomeIcon icon={faUsers} size="xs" />
                        Miembros {room.users.length}
                    </h4>
                </div>
            </div>
        </>
    )
};

export default RoomSideBar;