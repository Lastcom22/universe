/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { type ReactElement, lazy, useState, Suspense } from 'react';
import { useSession } from 'next-auth/react';
import Layout from '@/layout/index';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { useRouter } from 'next/router';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { getUserLocaleMessages } from '@/utils/messages';
import { env } from '@/env.mjs';

const LanguageSelector = lazy(() => import('@/components/profile/languageSelector'));
const ProfileConfig = lazy(() => import('@/components/profile/ProfileConfig'));
const AccountSettings = lazy(() => import('@/components/profile/accountSettings'));
const ChangePassword = lazy(() => import('@/components/profile/changePassword'))

type sections = 'account' | 'profile' | 'language' | 'password';

const multilanguage = env.NEXT_PUBLIC_CONFIG_MULTILANGUAGE === 'true';

const Tab = ({
  label,
  section,
  sectionTarget,
  onClick
}: {
  label: string;
  section: sections;
  sectionTarget: sections;
  onClick: (section: sections) => void;
}) => {
  return (
    <li
      className={`
        flex-1 cursor-pointer sm:px-5 max-sm:px-3 py-2 text-center rounded-t
        hover:bg-slate-100 hover:text-secondary
        ${section === sectionTarget ? 'bg-slate-100 ' : 'bg-slate-200'}
      `}
      onClick={() => onClick(sectionTarget)}
    >
      {label}
    </li>
  );
};

const Edit = () => {
  const t = useTranslations('Edit');
  const [section, setSection] = useState<sections>('account');
  const router = useRouter();

  const { data: session } = useSession();

  const { data: userData, isLoading, error } = api.users.get.useQuery({ id: session?.user.id! });


  if (error) {
    router.push('/notFound').catch((err) => console.error(err));
  }

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="flex justify-center">
        <div className="w-full sm:w-1/2 rounded shadow-md bg-white border p-5">
          <ul className="mb-5 flex list-none">
            <Tab label={t('account')} onClick={setSection} section={section} sectionTarget={'account'} />
            {!userData?.isSSO && <Tab label={t("password")} onClick={setSection} section={section} sectionTarget={'password'} />}
            <Tab label={t("profile")} onClick={setSection} section={section} sectionTarget={'profile'} />
          {
           multilanguage && (
            <Tab label={t("language")} onClick={setSection} section={section} sectionTarget={'language'} />
           )
          }
          </ul>
          <div className="w-full">
            <Suspense>
              {section === 'account' && <AccountSettings user={userData} />}
              {section === 'profile' && <ProfileConfig user={userData} />}
              {section === 'language' && <LanguageSelector user={userData} />}
              {section === 'password' && <ChangePassword user={userData} /> }
            </Suspense>
          </div>
        </div>
      </div>
    </>
  );
};

Edit.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

Edit.messages = ['Edit', ...Layout.messages];

export default Edit;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Edit.messages);

  return {
    props: {
      messages
    }
  };
}
