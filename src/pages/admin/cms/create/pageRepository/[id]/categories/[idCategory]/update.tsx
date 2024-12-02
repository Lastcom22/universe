import React, { type ReactElement } from 'react';
import { type GetServerSidePropsContext } from 'next';
import { get } from '@vercel/edge-config';

import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import Admin from '@/pages/admin';
import { getUserLocaleMessages } from '@/utils/messages';
import { prisma } from '@/server/db';
import type { Language, PageRepositoryCategory, RepositoryCategoryToTranslation } from '@prisma/client';
import { env } from '@/env.mjs';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import CategoryRepositoryForm from '@/components/admin/cms/pages/pageRepository/category/CategoryRepositoryForm';

type TranslatedCategory = RepositoryCategoryToTranslation & { lang: Language };
export type categoryRepositoryTranslation = PageRepositoryCategory & {
  translations: TranslatedCategory[];
};

const CategoryUpdate = ({ IdCategory, category }: { IdCategory: string; category: categoryRepositoryTranslation }) => {
  return <CategoryRepositoryForm mode='edit' IdCategory={IdCategory} category={category} />;
};

export default CategoryUpdate;
CategoryUpdate.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CategoryUpdate.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="category" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};
export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CategoryUpdate.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const { idCategory } = context.query;

  const category = await prisma.pageRepositoryCategory.findUniqueOrThrow({
    where: {
      id: (idCategory as string) ?? ''
    },
    include: {
      translations: {
        include: {
          lang: true
        }
      }
    }
  });

  return {
    props: {
      messages,
      setting,
      IdCategory: idCategory,
      category: {
        ...category,
        createdAt: DateTimeFormat(category.createdAt),
        updatedAt: DateTimeFormat(category.updatedAt)
      }
    }
  };
}
