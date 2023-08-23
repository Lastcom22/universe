import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import type {
  Language,
  PageItemToTranslation,
  PageRepositoryCategory,
  PageRepositoryItem,
  PageRepositoryItemAttachment,
  PageRepositoryItemCategory,
  RepositoryCategoryToTranslation
} from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import { env } from '@/env.mjs';
import ViewLinkItem from './ViewLinkItem';
import ViewFileItem from './ViewFileItem';

export type FullRepositoryItem = PageRepositoryItem & {
  attachments: PageRepositoryItemAttachment[];
  translations: (PageItemToTranslation & { lang: Language })[];
  categories: PageRepositoryItemCategory & {
    category: PageRepositoryCategory & { translations: (RepositoryCategoryToTranslation & { lang: Language })[] };
  };
};

const CmsViewItem = ({
  repositoryItem,
  bucketName
}: {
  repositoryItem: FullRepositoryItem;
  slug: string;
  item: string;
  bucketName: string;
}) => {
  console.log(repositoryItem);
  console.log("jjj")
  return (
    <>
      {repositoryItem.type === 'LINK' && <ViewLinkItem repositoryItem={repositoryItem} />}
      {repositoryItem.type === 'ATTACHMENT' && <ViewFileItem bucketName={bucketName} repositoryItem={repositoryItem} />}
    </>
  );
};

export default CmsViewItem;

CmsViewItem.messages = ['Cms', ...Layout.messages];
CmsViewItem.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CmsViewItem.messages);
  const { slug, item } = context.query;

  const repositoryItem = await prisma.pageRepositoryItem.findUnique({
    where: {
      id: item as string
    },
    include: {
      attachments: true,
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
  });



  if (!repositoryItem) {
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
      slug,
      item,
      bucketName: env.GCS_BUCKET_NAME,
      repositoryItem: {
        ...repositoryItem,
        createdAt: repositoryItem.createdAt.getTime(),
        updatedAt: repositoryItem.updatedAt.getTime(),
        attachments: repositoryItem.attachments.map((at) => {
          return { ...at, createdAt: at.createdAt.getTime(), updatedAt: at.updatedAt.getTime() };
        })
      }
    }
  };
}
