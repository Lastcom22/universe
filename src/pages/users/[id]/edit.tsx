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
import { type EdgeConfig } from '@/types/edge_config';
import { get } from '@vercel/edge-config';

const LanguageSelector = lazy(() => import('@/components/profile/languageSelector'));
const ProfileConfig = lazy(() => import('@/components/profile/ProfileConfig'));
const AccountSettings = lazy(() => import('@/components/profile/accountSettings'));
const ChangePassword = lazy(() => import('@/components/profile/changePassword'))

type sections = 'account' | 'profile' | 'language' | 'password';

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

const Edit = ({ setting }: { setting: EdgeConfig }) => {

  const multilanguage = setting.features_activation.multilanguage === 'true';
  const changePassword = setting.profile.change_password_in_settings === 'true';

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
        <div className="w-full rounded border bg-white p-5 shadow-md sm:w-1/2">
          <ul className="mb-5 flex list-none">
            <Tab label={t('account')} onClick={setSection} section={section} sectionTarget={'account'} />
            {(!userData?.isSSO && changePassword) && <Tab label={t('password')} onClick={setSection} section={section} sectionTarget={'password'} />}
            <Tab label={t('profile')} onClick={setSection} section={section} sectionTarget={'profile'} />
            {multilanguage && <Tab label={t('language')} onClick={setSection} section={section} sectionTarget={'language'} />}
          </ul>
          <div className="w-full">
            <Suspense>
              {section === 'account' && <AccountSettings user={userData} settings={setting} />}
              {section === 'profile' && <ProfileConfig user={userData} />}
              {section === 'language' && <LanguageSelector user={userData} />}
              {(section === 'password' && changePassword) && <ChangePassword user={userData} setting={setting} />}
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
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;

  return {
    props: {
      messages,
      setting
    }
  };
}
