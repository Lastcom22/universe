import type { IdeaView } from '@/components/ui-component/Idea';
import { useTranslations } from 'next-intl';
import NameWithInitial from '@/components/ui-component/NameWithInitial';
import Link from 'next/link';
import { type EdgeConfig } from '@/types/edge_config';
import NameUser from '@/utils/formatUserName/nameFormat';

const IdeaInfoContributor = ({ idea, settings }: { idea: IdeaView; settings: EdgeConfig }) => {
  const t = useTranslations('Ideacontributor');
  const show_complete_name = settings?.login.show_complete_name_instead_of_login === 'true';

  return (
    <div className="mb-5 rounded border bg-white shadow-md">
      <p className="p-2 text-base">{t('users')}</p>
      <div className="flex flex-wrap p-2">
        {idea.contributor?.map((user) => {
           const imageUser = user.details?.image ?? user.image;
          return (
            <>
              <div key={user.id} className="flex flex-row hover:shadow-md max-sm:flex-wrap">
                <Link href={`../../users/${user.id}/view`}>
                  <div
                    className="m-1
                rounded-full bg-primary text-center text-white "
                  >
                    <NameWithInitial onlyInitial={true} name={NameUser(user, show_complete_name)} image={imageUser} classSize={`${!imageUser ? 'px-3 py-2': ''} h-10 w-10`} />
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
