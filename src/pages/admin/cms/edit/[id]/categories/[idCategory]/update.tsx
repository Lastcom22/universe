import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import Admin from '@/pages/admin';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import UpdateCategory from '@/components/admin/cms/pageRepository/category/updateCategory/update';
import React, { type ReactElement } from 'react';
import { prisma } from '@/server/db';
import type{ Language, PageRepositoryCategory, RepositoryCategoryToTranslation } from '@prisma/client';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

type TranslatedCategory = RepositoryCategoryToTranslation & { lang: Language };
export type categoryRepositoryTranslation = PageRepositoryCategory & {
    translations: TranslatedCategory[]
}

const CategoryUpdate = ({ IdCategory, category }: { IdCategory: string, category: categoryRepositoryTranslation }) => {
  return <UpdateCategory IdCategory={IdCategory} category={category} />;
};

export default CategoryUpdate;
CategoryUpdate.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CategoryUpdate.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>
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
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  return {
    props: {
      messages,
      setting,
      IdCategory: idCategory,
      category: {
        ...category,
        createdAt: formatter.format(category.createdAt),
        updatedAt: formatter.format(category.updatedAt)
      }
    }
  };
}
