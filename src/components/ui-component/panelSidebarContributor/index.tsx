import type { IdeaView } from '@/components/ui-component/Idea';
import { useTranslations } from 'next-intl';
import NameWithInitial from '@/components/ui-component/NameWithInitial';
import Link from 'next/link';

const IdeaInfoContributor = ({ idea }: { idea: IdeaView }) => {
  const t = useTranslations('Ideacontributor');

  return (
    <div className="mb-5 rounded border bg-white shadow-md">
      <p className="p-2 text-base">{t('users')}</p>
      <div className="flex flex-wrap p-2">
        {idea.contributor?.map((user) => {
          return (
            <>
              <div key={user.id} className="flex flex-row hover:shadow-md max-sm:flex-wrap">
                <Link href={`../../users/${user.id}/view`}>
                  <div
                    className="m-1
                rounded-full bg-teal-600 text-center text-white "
                  >
                    <NameWithInitial onlyInitial={true} name={user.name || ''} classSize="px-3 py-2 h-10 w-10 " />
                  </div>
                </Link>
              </div>
            </>
          );
        })}
      </div>
    </div>
  );
};

export default IdeaInfoContributor;
