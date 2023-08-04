/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import AttachmentItem from '@/components/admin/cms/AttachmentItem';
import LinkItem from '@/components/admin/cms/LinkItem';
import { type FullRepositoryCategory } from '@/components/admin/cms/TagCategories';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';

import type {
  Language,
  PageItemToTranslation,
  PageRepositoryItem,
  PageRepositoryItemCategory,
} from '@prisma/client';
import {PageRepositoryItemType} from '@prisma/client'

import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import React, { useState, type ReactElement } from 'react';
import Admin from '../../../..';

const CreateRepositoryItem = ({
  languages,
  pageId,
  categories,
  item
}: {
  languages: Language[];
  pageId: string;
  categories: FullRepositoryCategory[];
  item: PageRepositoryItem & { translations: (PageItemToTranslation & { lang: Language })[]; categories: PageRepositoryItemCategory[] };
}) => {
  const t = useTranslations('AdminCms');
  const [type, setType] = useState<'LINK' | 'FILE'>(item?.type === PageRepositoryItemType.LINK ? 'LINK' : 'FILE');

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
      {type === 'LINK' && <LinkItem t={t} item={item} languages={languages} pageId={pageId} categories={categories} />}
      {type === 'FILE' && <AttachmentItem t={t} item={item} languages={languages} pageId={pageId} categories={categories} />}
    </>
  );
};

export default CreateRepositoryItem;

CreateRepositoryItem.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreateRepositoryItem.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreateRepositoryItem.messages);

  const { id, item } = context.query;

  const page = await prisma.page.findUniqueOrThrow({
    where: {
      id: (id as string) ?? ''
    },
    include: {
      categories: {
        include: {
          translations: {
            include: {
              lang: true
            }
          }
        }
      },
      repositoryItems: {
        include: {
          translations: {
            include: {
              lang: true
            }
          },
          categories: {
            include: {
              category: {
                include: {
                  translations: {
                    include: {
                      lang: true
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  });

  const languages = await prisma.language.findMany();
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });
  return {
    props: {
      messages,
      languages,
      pageId: id,
      categories: page.categories as FullRepositoryCategory[],
      item: page.repositoryItems
        .map((it) => ({
          ...it,
          createdAt: formatter.format(it.createdAt),
          updatedAt: formatter.format(it.updatedAt)
        }))
        .find((ri) => ri.id === item)
    }
  };
}
