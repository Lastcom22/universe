import { useTranslations } from "next-intl";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb, faUsers, faComment } from '@fortawesome/free-solid-svg-icons';
import { RoomProps } from "@/components/room/ViewRoom";
import Image from "next/image";
import Link from "next/link";
import HTMLEllipsis from 'react-lines-ellipsis/lib/html'
import Button from "../Button";
import { useRouter } from "next/router";


const RoomCard = ({ room }: { room: RoomProps }) => {
    const router = useRouter();
    const t = useTranslations("RoomList")

    const goToRoom = (id: string) => {
        void router.push(`/rooms/${id}/view`)
    }

    return (
        <div className="rounded shadow-md bg-white border">
            <div className="relative h-48 overflow-hidden bg-cover bg-center">
                <Link href={`/rooms/${room.id ?? ' '}/view`}>
                    <Image alt={room.name} src={room.image || '/assets/images/pollo-lolo.jpg'} width={600} height={0} className="w-full" />
                    <div className="absolute top-2 rounded">
                        <FontAwesomeIcon icon={faComment} size="lg" className="ml-4 bg-gray-700 p-2 text-white" />
                    </div>
                </Link>
            </div>
            <div className="py-9 pl-3">
                <h3 className="text-secondary mb-5">{room.name}</h3>
                <HTMLEllipsis unsafeHTML={room.description} maxLine={2} ellipsis='...' basedOn='letters' />
            </div>
            <div className="text-xs grid border-t-slate-400 grid-cols-2 bg-slate-100 py-4 px-4">
                <div className="pt-2">
                    <span className="mr-2">
                        <FontAwesomeIcon icon={faLightbulb} size="xs" className="" />
                        {t('ideas')} {room.ideas.length}
                    </span>
                    <span>
                        <FontAwesomeIcon icon={faUsers} size="xs" className="" />
                        {t('users')} {room.users.length}
                    </span>
                </div>
                <div className="text-right">
                    <Button classButton="text-white" onClick={() => goToRoom(room.id)} label={t("view_room")} />
                </div>
            </div>
        </div>
    )
};

export default RoomCard;