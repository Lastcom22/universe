/* eslint-disable @typescript-eslint/no-non-null-asserted-optional-chain */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { type ReactElement, lazy, useState, Suspense } from 'react';
import Layout from '@/layout/index';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { getUserLocaleMessages } from '@/utils/messages';
import { env } from '@/env.mjs';
import { type EdgeConfig } from '@/types/edge_config';
import { get } from '@vercel/edge-config';
import { prisma } from '@/server/db';
import { getServerAuthSession } from '@/server/auth';
import type { Cities, Countries, User, UserDetails } from '@prisma/client';

export type userMe = User & { details: (UserDetails & { cities?: Cities & { Countries: Countries } }) | null };

const LanguageSelector = lazy(() => import('@/components/profile/languageSelector'));
const ProfileConfig = lazy(() => import('@/components/profile/ProfileConfig'));
const AccountSettings = lazy(() => import('@/components/profile/accountSettings'));
const ChangePassword = lazy(() => import('@/components/profile/changePassword'));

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
    <button
      className={`
        flex-1 cursor-pointer rounded-t py-2 text-center hover:bg-slate-100 hover:text-secondary
        max-sm:px-3 sm:px-5
        ${section === sectionTarget ? 'bg-slate-100 ' : 'bg-slate-200'}
      `}
      onClick={() => onClick(sectionTarget)}
    >
      {label}
    </button>
  );
};

const Edit = ({ setting, userMe }: { setting: EdgeConfig; userMe: userMe }) => {
  const multilanguage = setting.features_activation.multilanguage === 'true';
  const changePassword = setting.profile.change_password_in_settings === 'true';

  const t = useTranslations('Edit');
  const [section, setSection] = useState<sections>('account');

  return (
    <div className="flex justify-center">
        <div className="w-full rounded border bg-white p-5 shadow-md sm:w-1/2">
          <ul className="mb-5 flex list-none">
            <Tab label={t('account')} onClick={setSection} section={section} sectionTarget={'account'} />
            {!userMe?.isSSO && changePassword && (
              <Tab label={t('password')} onClick={setSection} section={section} sectionTarget={'password'} />
            )}
            <Tab label={t('profile')} onClick={setSection} section={section} sectionTarget={'profile'} />
            {multilanguage && <Tab label={t('language')} onClick={setSection} section={section} sectionTarget={'language'} />}
          </ul>
          <div className="w-full">
            <Suspense>
              {section === 'account' && <AccountSettings user={userMe} settings={setting} />}
              {section === 'profile' && <ProfileConfig user={userMe} />}
              {section === 'language' && <LanguageSelector user={userMe} />}
              {section === 'password' && changePassword && <ChangePassword user={userMe} setting={setting} />}
            </Suspense>
          </div>
        </div>
      </div>
  );
};

Edit.getLayout = function getLayout(page: ReactElement) {
  return <Layout requiredUser>{page}</Layout>;
};

Edit.messages = ['Edit', ...Layout.messages];

export default Edit;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Edit.messages);
  const setting = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;
  const userSession = await getServerAuthSession(context);

  const userMe = await prisma.user.findUniqueOrThrow({
    where: {
      id: userSession?.user.id
    },
    include: {
      details: {
        include: {
          cities: {
            include: {
              Countries: true
            }
          }
        }
      }
    }
  });

  if (!userMe) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  return {
    props: {
      messages,
      setting,
      userMe: {
        ...userMe,
        createdAt: userMe.createdAt.getTime(),
        updatedAt: userMe.updatedAt.getTime(),
        emailVerified: userMe.emailVerified?.getTime() ?? null,
        lastConnectionAt: userMe.lastConnectionAt?.getTime() ?? null,
        passwordUpdatedAt: userMe.passwordUpdatedAt?.getTime() ?? null
      }
    }
  };
}
