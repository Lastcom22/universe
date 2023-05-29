/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import AttachmentItem from '@/components/admin/cms/AttachmentItem';
import LinkItem from '@/components/admin/cms/LinkItem';
import { type FullRepositoryCategory } from '@/components/admin/cms/TagCategories';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import type { Language } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import React, { useState, type ReactElement } from 'react';
import Admin from '../../../..';

const CreateRepositoryItem = ({ languages, pageId, categories }: { languages: Language[], pageId: string, categories: FullRepositoryCategory }) => {
  const t = useTranslations('AdminCms');
  const [type, setType] = useState<'LINK' | 'FILE'>('LINK');

  return (
    <>
      <SelectWithTitle
        value={type}
        onChange={(value) => setType(value as 'LINK' | 'FILE')}
        options={[
          { text: 'Link', value: 'LINK' },
          { text: 'File', value: 'FILE' }
        ]}
        id="select_type_repository_item"
        label={t('select_repository_item_type')}
      />
      {type === 'LINK' && <LinkItem t={t} languages={languages} pageId={pageId} categories={[]}/>}
      {type === 'FILE' && <AttachmentItem t={t} languages={languages} pageId={pageId} categories={[]}/>}
    </>
  );
};

export default CreateRepositoryItem;

CreateRepositoryItem.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreateRepositoryItem.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreateRepositoryItem.messages);

	const {id} = context.query

  const page = await prisma.page.findUniqueOrThrow({
    where: {
      id: id as string ?? ""
    },
    include: {
      categories: true
    }
  })


  const languages = await prisma.language.findMany();

  return {
    props: {
      messages,
      languages,
			pageId: id,
      categories: page.categories
    }
  };
}
