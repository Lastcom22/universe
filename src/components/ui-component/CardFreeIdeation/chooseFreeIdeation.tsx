import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLightbulb } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Image from 'next/image';
import Link from 'next/link';
import Button from '../Button';
import { useRouter } from 'next/router';

const FreeIdeationCardChoose = ({ cardChoose }: { cardChoose: boolean; }) => {
    const router = useRouter();
    const t = useTranslations('ChooseActivity');

    const goToCreateIdea = () => {
        router.push("/ideas/create").catch((err) => console.log(err))
    }

    return (
        <div className="rounded shadow-md bg-white border relative">
            <div className={cardChoose ? "h-38" : "relative h-48 overflow-hidden bg-cover bg-center"}>
                <Link href="/ideas/create">
                    <Image alt="FreeIdeation" src='/assets/images/new_idea_tematica_libre.png' width={600} height={0} className="w-full" />
                    <div className="absolute top-2 rounded">
                        <FontAwesomeIcon icon={faLightbulb as IconProp} size="lg" className="ml-4 bg-primary border border-white p-2 text-white" />
                    </div>
                </Link>
            </div>
            <div className="py-8 pl-3 mb-14">
                <h3 className="mb-5">{t("titleFreeIdeation")}</h3>
            </div>
            <div className="text-sm grid border-t-slate-400 items-center bg-slate-100 py-4 px-4 absolute w-full bottom-0">
                <div className="flex justify-center">
                    <Button classButton="text-white w-60" onClick={() => goToCreateIdea()} label={t("CardChoose.CreateIdea")} />
                </div>
            </div>
        </div>
    )
};

export default FreeIdeationCardChoose;
