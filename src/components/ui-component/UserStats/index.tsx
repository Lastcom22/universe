import { useTranslations } from "next-intl";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faThumbsUp, faComment, faHeart, faCodeFork, faEye, faLightbulb, faStar, faTrophy, faThermometer, faComments } from "@fortawesome/free-solid-svg-icons";
import NameWithInitial from "../NameWithInitial";
import { User } from "@prisma/client";
import ButtonCircle from "../ButtonCircle";
import Link from "next/link";


interface UserStatsProps {
    user: User
}

const UserStats = ({user} : UserStatsProps) => {
    const t = useTranslations('ViewUser');

    return (
        <div className="rounded shadow-md bg-white border p-5 flex">
            <div className="flex flex-col basis-1/3 border-r-2 border-slate-200 mr-6">
                <div>
                    <FontAwesomeIcon icon={faThermometer} size="xs" className='mr-1 text-primary' />
                    <span>{t('points')}</span>
                </div>
                <div>
                    <FontAwesomeIcon icon={faEye} size="xs" className='mr-1 text-primary' />
                    <span>{t('views')}</span>
                </div>
                <div>
                    <FontAwesomeIcon icon={faComment} size="xs" className='mr-1 text-primary' />
                    <span>{t('comments')}</span>
                </div>
                <div>
                    <FontAwesomeIcon icon={faCodeFork} size="xs" className='mr-1 text-primary' />
                    <span>{t('contributions')}</span>
                </div>
            </div>
            <div className="flex flex-col basis-1/3 border-r-2 border-slate-200 mr-6">
                <div>
                    <FontAwesomeIcon icon={faLightbulb} size="xs" className='mr-1 text-primary' />
                    <span>{t('ideas')}</span>
                </div>
                <div>
                    <FontAwesomeIcon icon={faStar} size="xs" className='mr-1 text-primary' />
                    <span>{t('featured')}</span>
                </div>
                <div>
                    <FontAwesomeIcon icon={faTrophy} size="xs" className='mr-1 text-primary' />
                    <span>{t('winner')}</span>
                </div>
            </div>
            <div className="flex flex-col basis-1/3">
                <div>
                    <FontAwesomeIcon icon={faHeart} size="xs" className='mr-1 text-primary' />
                    <span>{t('favorite')}</span>
                </div>
                <div>
                    <FontAwesomeIcon icon={faThumbsUp} size="xs" className='mr-1 text-primary' />
                    <span>{t('vote')}</span>
                </div>
                <div>
                    <FontAwesomeIcon icon={faComments} size="xs" className='mr-1 text-primary' />
                    <span>{t('room')}</span>
                </div>
            </div>
        </div>
    );
};

export default UserStats;