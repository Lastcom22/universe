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
      <div className="w-full bg-white" style={{ height: 800 }}>
        <TextField required label={t('name')} value={name} onChange={(ev) => setName(ev.target.value)} />
        <TextField label={t('weight')} type={'number'} value={weight} onChange={(ev) => setWeight(parseInt(ev.target.value))} />
        <Button classButton="text-white" label={t('add_new_question')} onClick={doCreate} disabled={!name} />
        {loading && <Loader />}
      </div>
    </>
  );
};

export default CreateQuestionField;
CreateQuestionField.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
CreateQuestionField.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreateQuestionField.messages);
  const { questionId } = context.query;
  return {
    props: {
      messages,
      id: questionId as string
    }
  };
}
