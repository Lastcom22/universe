/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Button from '@/components/ui-component/Button';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import Admin from '@/pages/admin';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { Tab, Tabs, TextField } from '@mui/material';
import type { Language } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { useState, type ReactElement } from 'react';
import CreateRepositoryItem from '../repository/[item]';
import React from 'react';

const CreateCategory = ({ languages, pageId }: { languages: Language[], pageId: string }) => {
  const t = useTranslations('AdminCms');
  const [tab, setTab] = useState(0);
  const [name, setName] = useState<{ [str: string]: string }>({});
  const router = useRouter()

  const createFn = api.pages.createCategory.useMutation();

  const doCreate = () => {
    createFn.mutateAsync({
      pageId,
      translations: Object.keys(name).map((lan) => ({ lang: languages.find((l) => l.abbreviation === lan)!.id, title: name[lan]! })),
    }).then(() => {
      router.back()
    }).catch((err) => {
      console.error(err)
    })
  }

  return (
    <>
      <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
        {languages.map((lan, i) => {
          return <Tab label={lan.name} key={`${lan.abbreviation}-tab`} {...a11yProps(i)} />;
        })}
      </Tabs>
      {languages.map((lan, i) => {
        return (
          <TabPanel value={tab} index={i} key={lan.abbreviation}>
            <TextField
              value={name[lan.abbreviation]}
              onChange={(ev) => setName((prev) => ({ ...prev, [lan.abbreviation]: ev.target.value }))}
              label={t('name')}
            />
          </TabPanel>
        );
      })}
      <Button classButton='text-white' label={t('category.create_category')} onClick={() => doCreate()} />
    </>
  );
};

export default CreateCategory;

CreateCategory.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreateCategory.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreateRepositoryItem.messages);

  const { id } = context.query;

  const languages = await prisma.language.findMany();

  return {
    props: {
      messages,
      languages,
      pageId: id
    }
  };
}
