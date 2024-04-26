import Button from '@/components/ui-component/Button';
import Loader from '@/components/ui-component/Loader';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { TextField } from '@mui/material';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { useState, type ReactElement } from 'react';
import Admin from '..';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { prisma } from '@/server/db';
import { type ExpertFormQuestion } from '@prisma/client';

const UpdateQuestion = ({ expertFormQuestion }: { expertFormQuestion: ExpertFormQuestion }) => {
  const t = useTranslations('AdminConfig');
  const [name, setName] = useState(expertFormQuestion.name ?? '');
  const [weight, setWeight] = useState(expertFormQuestion.weight ?? 0);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const update = api.revision.updateQuestion.useMutation();

  const doSave = () => {
    if (name) {
      setLoading(true);
      update
        .mutateAsync({
          id: expertFormQuestion.id,
          name,
          weight
        })
        .then(() => {
          router.back();
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <ArticleWithTitle title={t('add_new_question')} />
        <TextField className="my-4 w-full" required label={t('name')} value={name} onChange={(ev) => setName(ev.target.value)} />
        <TextField
          className="my-4 w-full"
          label={t('weight')}
          type={'number'}
          value={weight}
          onChange={(ev) => setWeight(parseInt(ev.target.value))}
        />
        <Button classButton="text-white" label={t('add_new_question')} onClick={doSave} disabled={!name} />
        {loading && <Loader />}
      </div>
    </>
  );
};

export default UpdateQuestion;
UpdateQuestion.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
UpdateQuestion.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, UpdateQuestion.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query;

  const expertFormQuestion = await prisma.expertFormQuestion.findFirstOrThrow({
    where: {
      id: (id as string) ?? ''
    }
  });

  if (!expertFormQuestion) {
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
      expertFormQuestion
    }
  };
}
