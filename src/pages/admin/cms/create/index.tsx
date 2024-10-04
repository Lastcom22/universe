import { Button } from '@mui/material';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { TextField } from '@mui/material';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState, type ReactElement } from 'react';
import Admin from '..';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

type LanguageInputInfo = {
  languageId: string;
  info: {
    title: string | undefined;
    description: string | undefined;
  };
};

const CreatePage = () => {
  const t = useTranslations('AdminCms');
  const router = useRouter();
  const languageInputs: LanguageInputInfo[] = [];
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');

  const save = api.pages.create.useMutation();

  const handleClick = () => {
    save
      .mutateAsync({
        title,
        path: slug,
        type: 'PAGE',
        pageInfo: languageInputs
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
      <div className="flex h-full min-h-fit w-full gap-4 bg-white px-5 py-12">
        <TextField value={title} variant="standard" label={t('menu-item-title')} onChange={(ev) => setTitle(ev.target.value)} />
        <TextField value={slug} variant="standard" label={t('menu-item-slug')} onChange={(ev) => setSlug(ev.target.value)} />
        <Button className="border border-solid border-blue-500" onClick={handleClick}>
          {t('add')}
        </Button>
      </div>
    </>
  );
};

export default CreatePage;
CreatePage.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreatePage.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="cms" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreatePage.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  return {
    props: {
      messages,
      setting
    }
  };
}
