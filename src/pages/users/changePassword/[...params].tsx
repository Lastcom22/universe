/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-unnecessary-type-assertion */
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { useState, type ReactElement, useEffect } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { prisma } from '@/server/db';
import type { User, PasswordResetToken } from '@prisma/client';
import NewPassword from '@/components/user/password/newPassword';
import { useRouter } from 'next/router';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { type EdgeConfig } from '@/types/edge_config';

export type passwordResetTokenWithUser = PasswordResetToken & { user: User };

const App = ({ validateToken, setting }: { validateToken?: passwordResetTokenWithUser; setting: EdgeConfig }) => {
  const [message, setMessage] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState<boolean>(false);

  const t = useTranslations('changePassword');
  const router = useRouter();

  useEffect(() => {
    const validateResetToken = () => {
      if (!validateToken) {
        setMessage(t('tokenInvalid'));
        return;
      }

      try {
        const now = new Date();
        const expiresAt = new Date(validateToken.expiresAt);

        if (expiresAt <= now) {
          setMessage(t('tokenExpired'));
          return;
        }

        if (validateToken.used) {
          setMessage(t('tokenUsed'));
          return;
        }

        setNewPassword(true);
      } catch (error) {
        console.error('Error', error);
        setMessage('errorToken');
      }
    };

    validateResetToken();
  }, [validateToken, router]);

  return (
    <div className="mt-9 flex items-center justify-center sm:w-1/3">
      <div className="w-full rounded-lg bg-white p-8 shadow-md">
        {message ? (
          <p className="text-red-500">{message}</p>
        ) : (
          newPassword && <NewPassword tokenValidate={validateToken!} setting={setting} />
        )}
      </div>
    </div>
  );
};

App.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.noauth}>{page}</Layout>;
};

App.messages = ['changePassword', ...Layout.messages];

export default App;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, App.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { params } = context.query;

  const [token, id] = params as string[];

  const validateToken =
    token && id
      ? await prisma.passwordResetToken.findFirst({
          where: {
            token: token ?? '',
            userId: id ?? ''
          },
          include: {
            user: true
          }
        })
      : undefined;

  if (validateToken) {
    return {
      props: {
        messages,
        setting,
        validateToken: {
          ...validateToken,
          expiresAt: validateToken?.expiresAt.getTime(),
          user: {
            ...validateToken?.user,
            password: null,
            salt: null,
            emailVerified: validateToken?.user.emailVerified?.getTime() ?? null,
            lastConnectionAt: validateToken?.user.lastConnectionAt?.getTime() ?? null,
            passwordUpdatedAt: validateToken?.user.passwordUpdatedAt?.getTime() ?? null,
            createdAt: validateToken?.user.createdAt.getTime(),
            updatedAt: validateToken?.user.updatedAt.getTime()
          }
        }
      }
    };
  }

  return {
    props: {
      messages,
      setting
    }
  };
}
