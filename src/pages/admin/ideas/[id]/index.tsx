import Button from '@/components/ui-component/Button';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { Tab, Tabs, TextField } from '@mui/material';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useState, type ReactElement } from 'react';
import Admin from '../..';
import type { Category, IdeaToLanguage, Language, User } from '@prisma/client';
import TabPanel from '@/components/ui-component/TabPanel';
import type { FullIdea } from '..';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import parse from 'html-react-parser';

const TextEntry = ({
  label,
  value,
  editing,
  setData
}: {
  label: string;
  value: number | string | null;
  editing?: boolean;
  setData?: (val: string) => void;
}) => {
  const t = useTranslations('AdminUsers');

  return (
    <div className="flex w-full">
      <span className="mr-2 font-bold">{t(label)}:</span>
      {editing ? (
        <>
          <TextField value={value} onChange={(ev) => setData?.(ev.target.value)} label={t(label)} />
        </>
      ) : (
        <span>{value}</span>
      )}
    </div>
  );
};

const AdminViewUser = ({ idea }: { idea: FullIdea & { category: Category; createdBy: User } }) => {
  const t = useTranslations('AdminUsers');
  const [isUpdating, setIsUpdating] = useState(false);
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });
  const translate = useLocalizeOrDefault();
  const [tab, setTab] = useState(0);
  
  const update = api.ideas.update.useMutation();

  const save = () => {
    setIsUpdating(false);
  };

  const translated = translate<IdeaToLanguage & { language: Language }>(idea);

  return (
    <>
      <div className="flex w-full justify-end gap-2">
        {!isUpdating ? (
          <Button
            label={t('edit')}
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
            <TextEntry label={'id'} value={idea.id} />
            <hr className=" " />
            <TextEntry label={'title'} value={translated.title} editing={isUpdating} />
            <hr className=" " />
            <TextEntry label={'createdBy'} value={idea.createdBy.name} editing={isUpdating} />
            <hr className=" " />
            <TextEntry label={'state'} value={idea.state} />
            <hr className=" " />
            <TextEntry label={'category'} value={idea.category.name} editing={isUpdating} />
            <hr className=" " />
            <TextEntry label={'createdAt'} value={formatter.format(new Date(idea.createdAt as unknown as number))} />
            <hr className=" " />
            <TextEntry label={'updatedAt'} value={formatter.format(new Date(idea.updatedAt as unknown as number))} />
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

export default AdminViewUser;

AdminViewUser.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

AdminViewUser.messages = ['AdminIdeas', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminViewUser.messages);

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

  return {
    props: {
      messages,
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
