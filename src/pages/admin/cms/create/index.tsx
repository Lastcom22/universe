import Button from '@/components/ui-component/Button';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { TextField } from '@mui/material';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import React, { useState, type ReactElement } from 'react';
import Admin from '..';

const CreatePage = () => {
  const t = useTranslations('AdminCms');
  const [title, setTitle] = useState('');
  const save = api.page.create.useMutation();

  const handleClick = () => {
    save
      .mutateAsync({
        title
      })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        console.log(err);
      });
  };

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white">
        <TextField value={title} variant="standard" label={t('menu-item-title')} onChange={(ev) => setTitle(ev.target.value)} />
        <Button label="Add" primary onClick={handleClick} />
      </div>
    </>
  );
};

export default CreatePage;
CreatePage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreatePage.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreatePage.messages);

  return {
    props: {
      messages
    }
  };
}
