import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import { Language, PageItemToTranslation, PageRepositoryCategory, PageRepositoryItem, PageRepositoryItemAttachment, PageRepositoryItemCategory, RepositoryCategoryToTranslation } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';

type FullRepositoryItem = PageRepositoryItem & {
	attachments: PageRepositoryItemAttachment[],
	translations: (PageItemToTranslation & {lang: Language})[]
	categories: PageRepositoryItemCategory & {category: PageRepositoryCategory & {translations: (RepositoryCategoryToTranslation & {lang: Language})[]}}
}
const CmsViewItem = ({ repositoryItem, slug, item }: { repositoryItem: FullRepositoryItem, slug: string; item: string }) => {
  return (
    <>
      {slug} {item}
    </>
  );
};
export default CmsViewItem;

CmsViewItem.messages = [...Layout.messages];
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
	})

  return {
    props: {
      messages,
      slug,
      item,
			repositoryItem
    }
  };
}
