import Button from '@/components/ui-component/Button';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { Tab, Tabs } from '@mui/material';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useState, type ReactElement } from 'react';
import Admin from '../..';
import type { Category, IdeaToLanguage, Language, User } from '@prisma/client';
import TabPanel from '@/components/ui-component/TabPanel';
import type { FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import parse from 'html-react-parser';
import { useRouter } from 'next/router';
import TextEntry from '@/components/ui-component/Admin/TextEntry';
import SelectEntry from '@/components/ui-component/Admin/SelectEntry';
import CheckboxEntry from '@/components/ui-component/Admin/CheckboxEntry';
import withNotification, { type WithNotificationProps} from '@/hof/withNotification';

const AdminViewIdea = ({
  idea,
  languages,
  categories,
  sendNotifications
}: {
  idea: FullIdea & { category: Category; createdBy: User };
  languages: Language[];
  categories: Category[];
} & WithNotificationProps) => {
  const router = useRouter();
  const t = useTranslations('AdminIdeas');
  const [isUpdating, setIsUpdating] = useState( router.query.hasOwnProperty('edit'));
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });
  const translate = useLocalizeOrDefault();
  const [tab, setTab] = useState(0);

  const [loading, setLoading] = useState(false);

  const [data, setData] = useState(
    languages.reduce((acc, lang) => {
      const ideaInfo = idea.ideaInfo.find((info) => info.languageId === lang.id) ?? { title: '', id: '' };
      return { ...acc, [lang.abbreviation]: { ...ideaInfo, langId: lang.id, infoId: ideaInfo.id } };
    }, {} as { [key: string]: { title: string; infoId?: string; langId: string } })
  );
  const [category, setCategory] = useState(idea.categoryId);
  const [featured, setFeatured] = useState(idea.featured);

  const update = api.ideas.update.useMutation();

  const save = () => {
    setLoading(true);
    update
      .mutateAsync({
        id: idea.id,
        categoryId: category,
        featured,
        info: Object.values(data),
        createdById: idea.createdById
      })
      .then((val)=> {
        sendNotifications();
        return val;
      })
      .then(() => {
        router.reload();
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setIsUpdating(false);
        setLoading(false);
      });
  };

  const translated = translate<IdeaToLanguage & { language: Language }>(idea);

  return (
    <>
      <div className="flex w-full justify-end gap-2">
        {!isUpdating ? (
          <Button
            label={t('edit')}
            disabled={loading}
            onClick={() => {
              setIsUpdating(true);
            }}
          />
        ) : (
          <Button label={t('save')} onClick={save} />
        )}
      </div>
      <div className="w-full rounded">
        <Tabs value={tab} onChange={(_, val) => setTab(val as number)}>
          <Tab label={t('details')} />
          <Tab label={t('content')} />
          <Tab label={t('attachment')} />
        </Tabs>
        <TabPanel value={tab} index={0}>
          <div className="flex flex-col gap-2">
            <TextEntry namespace={'AdminIdeas'} label={'id'} value={idea.id} />
            <hr className=" " />
            {Object.keys(data).map((lang) => {
              if(!data[lang]){
                return
              }
              const item = data[lang];
              return (
                <div key={lang}>
                  <h3>{lang}</h3>
                  <TextEntry namespace={'AdminIdeas'}
                    label={'title'}
                    value={item?.title ?? ''}
                    editing={isUpdating}
                    setData={(val) => setData((prev) => ({ ...prev, [lang]: { ...(prev[lang] ?? {langId: ''}), title: val ?? '' } }))}
                  />

                  <hr className=" " />
                </div>
              );
            })}
            <TextEntry namespace={'AdminIdeas'} label={'createdBy'} value={idea.createdBy.name} className={'mt-2'} />
            <hr className=" " />
            <TextEntry namespace={'AdminIdeas'} label={'state'} value={idea.state} />
            <hr className=" " />
            <CheckboxEntry namespace={'AdminIdeas'} label={'feature'} value={featured} editing={isUpdating} setData={(val) => setFeatured(val)} />
            <hr className=" " />
            <SelectEntry
              label={'category'}
              options={categories.map((c) => ({ label: c.name, id: c.id }))}
              value={category}
              setData={(val) => setCategory(val)}
              editing={isUpdating}
            />
            <hr className=" " />
            <TextEntry namespace={'AdminIdeas'} label={'createdAt'} value={formatter.format(new Date(idea.createdAt as unknown as number))} />
            <hr className=" " />
            <TextEntry namespace={'AdminIdeas'} label={'updatedAt'} value={formatter.format(new Date(idea.updatedAt as unknown as number))} />
          </div>
        </TabPanel>
        <TabPanel value={tab} index={1}>
          {parse(translated.description)}
        </TabPanel>
        <TabPanel value={tab} index={2}>
          {idea.attachments.map((a, i) => {
            return <p key={i}>{a}</p>;
          })}
        </TabPanel>
      </div>
    </>
  );
};

export default withNotification(AdminViewIdea);

AdminViewIdea.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

AdminViewIdea.messages = ['AdminIdeas', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminViewIdea.messages);

  const { id } = context.query;

  const idea = await prisma.idea.findUnique({
    where: {
      id: id as string
    },
    include: {
      ideaInfo: {
        include: {
          language: true
        }
      },
      createdBy: true,
      category: true,
      status: true
    }
  });

  if (!idea) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }

  const languages = await prisma.language.findMany({where: {active: true}});
  const categories = await prisma.category.findMany({where: {active: true}});

  return {
    props: {
      messages,
      languages,
      categories,
      idea: {
        ...idea,
        createdAt: idea.createdAt.getTime(),
        updatedAt: idea.updatedAt.getTime(),
        createdBy: {
          ...idea.createdBy,
          createdAt: idea.createdAt.getTime(),
          updatedAt: idea.updatedAt.getTime(),
          emailVerified: idea.createdBy.emailVerified?.getTime() ?? null
        }
      }
    }
  };
}
