import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendar } from '@fortawesome/free-solid-svg-icons';
import type { IdeaView } from '@/components/ui-component/Idea';
import { useTranslations } from 'next-intl';
import NameWithInitial from '@/components/ui-component/NameWithInitial';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import Link from 'next/link';
import { type EdgeConfig } from '@/types/edge_config';
import NameUser from '@/utils/formatUserName/nameFormat';

const IdeaInfoCreatedPanel = ({ idea, settings }: { idea: IdeaView; settings: EdgeConfig }) => {
  const t = useTranslations('IdeaInfoAuthor');

  return (
    <div className="mb-5 rounded border bg-white shadow-md">
      <p className="p-2 text-base">{t('created-by')}</p>
      <div className="flex flex-col p-2">
        {idea.authors.map((user) => {
          const imageUser = user.details?.image ?? user.image;
          return (
            <div key={user.id}>
              <Link href={`../../users/${user.id}/view`}>
                <div key={user.id} className="flex flex-row hover:shadow-md max-sm:flex-wrap">
                  <div
                    className="m-1
                rounded-full bg-primary text-center text-white "
                  >
                    <NameWithInitial
                      onlyInitial={true}
                      image={imageUser}
                      name={NameUser(user, settings)}
                      classSize={`${!imageUser ? 'px-3 py-2' : ''} h-10 w-10`}
                    />
                  </div>
                  <div className="ml-2 flex items-center text-sm">{NameUser(user, settings)}</div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>

      <div className="label-text-xs bg-gray-100 p-4 text-primaryDark">
        <FontAwesomeIcon icon={faCalendar as IconProp} size="sm" /> {idea.createdAt.toLocaleDateString('es-ES')}
      </div>
    </div>
  );
};

export default IdeaInfoCreatedPanel;
