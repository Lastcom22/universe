import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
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
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { type ReactElement } from 'react';

type FullRepositoryItem = PageRepositoryItem & {
  attachments: PageRepositoryItemAttachment[];
  translations: (PageItemToTranslation & { lang: Language })[];
  categories: PageRepositoryItemCategory & {
    category: PageRepositoryCategory & { translations: (RepositoryCategoryToTranslation & { lang: Language })[] };
  };
};

const ViewLinkItem = ({ repositoryItem }: {repositoryItem: FullRepositoryItem}) => {
	const t = useTranslations('Cms')
	const localize = useLocalizeOrDefault()
	const localized = localize<PageItemToTranslation & { lang: Language }>(repositoryItem)
	
	return <>
	<Link href={localized.url ?? "#"}>{t("open_link")}</Link>
	<div>
		<div>{localized.title}</div>
		<div>{localized.body}</div>
	</div>
	</>
}

const ViewFileItem = ({ repositoryItem }: {repositoryItem: FullRepositoryItem}) => {
	return <></>
}

const CmsViewItem = ({ repositoryItem, slug, item }: { repositoryItem: FullRepositoryItem; slug: string; item: string }) => {
  
	return ( 
    <>
      {repositoryItem.type === "LINK" && <ViewLinkItem repositoryItem={repositoryItem} />}
      {repositoryItem.type === "ATTACHMENT" && <ViewFileItem repositoryItem={repositoryItem} />}
    </>
  );
};
export default CmsViewItem;

CmsViewItem.messages = ["Cms", ...Layout.messages];
CmsViewItem.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CmsViewItem.messages);
  const { slug, item } = context.query;

  const repositoryItem = await prisma.pageRepositoryItem.findUniqueOrThrow({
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

  return {
    props: {
      messages,
      slug,
      item,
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
