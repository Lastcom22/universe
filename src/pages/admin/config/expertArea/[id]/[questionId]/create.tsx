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
import Admin from '../..';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

const CreateQuestionField = ({ id }: { id: string }) => {
  const t = useTranslations('AdminConfig');
  const [name, setName] = useState('');
  const [weight, setWeight] = useState(0);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const create = api.revision.createField.useMutation();

  const doCreate = () => {
    if (name) {
      setLoading(true);
      create
        .mutateAsync({
          questionId: id,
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
        <ArticleWithTitle title={t('addOptions')} />
        <TextField className="my-4 w-full" required label={t('name')} value={name} onChange={(ev) => setName(ev.target.value)} />
        <TextField
          className="my-4 w-full"
          label={t('weight')}
          type={'number'}
          value={weight}
          onChange={(ev) => setWeight(parseInt(ev.target.value))}
        />
        <Button classButton="text-white" label={t('save_tag')} onClick={doCreate} disabled={!name} />
        {loading && <Loader />}
      </div>
    </>
  );
};

export default CreateQuestionField;
CreateQuestionField.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
CreateQuestionField.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreateQuestionField.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { questionId } = context.query;
  return {
    props: {
      messages,
      setting,
      id: questionId as string
    }
  };
}
