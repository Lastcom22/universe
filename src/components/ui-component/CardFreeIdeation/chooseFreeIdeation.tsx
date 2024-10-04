import { useTranslations } from 'next-intl';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLightbulb } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Image from 'next/image';
import Link from 'next/link';
import Button from '../Button';
import { useRouter } from 'next/router';

const FreeIdeationCardChoose = ({ cardChoose }: { cardChoose: boolean }) => {
  const router = useRouter();
  const t = useTranslations('ChooseActivity');

  const goToCreateIdea = () => {
    router.push('/ideas/create').catch((err) => console.log(err));
  };

  return (
    <div className="relative rounded border bg-white shadow-md">
      <div className={cardChoose ? 'h-38' : 'relative h-48 overflow-hidden bg-cover bg-center'}>
        <Link href="/ideas/create">
          <Image alt="FreeIdeation" src="/assets/images/new_idea_tematica_libre.png" width={600} height={0} className="w-full" />
          <div className="absolute top-2 rounded">
            <FontAwesomeIcon icon={faLightbulb as IconProp} size="lg" className="ml-4 border border-white bg-primary p-2 text-white" />
          </div>
        </Link>
      </div>
      <div className="mb-14 py-8 pl-3">
        <h3 className="mb-5">{t('titleFreeIdeation')}</h3>
      </div>
      <div className="absolute bottom-0 grid w-full items-center border-t-slate-400 bg-slate-100 px-4 py-4 text-sm">
        <div className="flex justify-center">
          <Button classButton="text-white w-60" onClick={() => goToCreateIdea()} label={t('CardChoose.CreateIdea')} />
        </div>
      </div>
    </div>
  );
};

export default FreeIdeationCardChoose;
