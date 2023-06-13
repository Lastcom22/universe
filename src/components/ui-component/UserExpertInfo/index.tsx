import type { User, Category } from "@prisma/client";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGraduationCap } from '@fortawesome/free-solid-svg-icons';
import { useTranslations } from 'next-intl';

interface UserExpertProps {
    user: User & { 
        categories: Category[]
    }
}

const UserExpertInfo = ({user}: UserExpertProps) => {
    const t = useTranslations('UserInfo');

    return (
        <>
            <div className="rounded shadow-md bg-white border p-5">
                {user.categories && (
                    <div className="flex flex-row w-full">
                        <div>
                            {user.categories.map((c) => 
                            <span className="border border-slate-500 rounded p-1 label-text-xs text-gray-800 mr-2" key={c.id}>
                                <FontAwesomeIcon icon={faGraduationCap} className='mr-1 pt-1' />{c.name}</span>)}
                        </div>
                    </div>
                    )}
            </div>
        </>
    );
};

export default UserExpertInfo;