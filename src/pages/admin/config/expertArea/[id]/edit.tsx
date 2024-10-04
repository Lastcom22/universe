import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import Button from '@/components/ui-component/Button';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import { IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import type { ExpertForm, ExpertFormField, ExpertFormQuestion } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { type ReactElement } from 'react';
import Admin from '..';
import { api } from '@/utils/api';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

type FullQuestion = ExpertFormQuestion & { fields: ExpertFormField[] };

export const getPercentage = (weight: number, total: number, totalElems: number) => {
  if (total === totalElems) {
    return `${weight}/${total}`;
  }

  return `${((weight / total) * 100).toFixed(0)}%`;
};

const Question = ({ question, total, elems, id }: { question: FullQuestion; total: number; elems: number; id: string }) => {
  const t = useTranslations('AdminConfig');

  const deleteField = api.revision.deleteField.useMutation();
  const deleteQuestion = api.revision.deleteQuestion.useMutation();
  const router = useRouter();

  const doDeleteQuestion = (id: string) => {
    deleteQuestion
      .mutateAsync(id)
      .then(() => {
        router.reload();
      })
      .catch((err) => {
        console.error(err);
      });
  };
  const doDeleteField = (id: string) => {
    deleteField
      .mutateAsync(id)
      .then(() => {
        router.reload();
      })
      .catch((err) => {
        console.error(err);
      });
  };

  return (
    <div className="h-fit bg-white p-8 shadow-lg">
      <h2 className="text-lg font-semibold">
        {question.name} | {t('weight')}: {question.weight} ({getPercentage(question.weight, total, elems)})
        <div className="flex justify-end">
          <Link href={`/admin/config/expertArea/${question.id}/update`}>
            <EditIcon className="text-green-500" />
          </Link>
          <IconButton onClick={() => doDeleteQuestion(question.id)}>
            <DeleteIcon className="text-red-500" />
          </IconButton>
        </div>
      </h2>
      <div className="mt-8">
        {question.fields
          .sort((a, b) => b.weight - a.weight)
          .map((field) => {
            return (
              <div key={field.id} className="flex">
                <div className="flex-1">{field.name}</div>
                <div>{field.weight}</div>
                <div>
                  <IconButton onClick={() => doDeleteField(field.id)}>
                    <DeleteIcon />
                  </IconButton>
                </div>
              </div>
            );
          })}
        <div>
          <Link href={`/admin/config/expertArea/${id}/${question.id}/create`} className={'font-semibold text-blue-500'}>
            {t('create_new_field')}
          </Link>
        </div>
      </div>
    </div>
  );
};

const EditExpertForm = ({ form, id }: { form: ExpertForm & { questions: FullQuestion[] }; id: string }) => {
  const t = useTranslations('AdminConfig');
  const router = useRouter();

  const total = form.questions.reduce((acc, item) => acc + item.weight, 0);

  return (
    <>
      <BreadcrumbsIdea id={id} name={form.name ?? ''} />
      <h1>{form.name}</h1>
      <Button
        classButton="text-white"
        label={t('add_new_question')}
        onClick={() => {
          router.push(`/admin/config/expertArea/${id}/create`).catch((err) => console.error(err));
        }}
      />
      <div className="grid w-full gap-4 max-sm:grid-cols-1 sm:grid-cols-3">
        {form.questions.map((question) => (
          <Question key={question.id} question={question} total={total} elems={form.questions.length} id={id} />
        ))}
      </div>
    </>
  );
};

export default EditExpertForm;
EditExpertForm.messages = ['AdminConfig', 'Breadcrumbs', ...Admin.messages, ...Layout.messages];
EditExpertForm.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="settings" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, EditExpertForm.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const { id } = context.query;

  const form = await prisma.expertForm.findUniqueOrThrow({
    where: {
      id: id as string
    },
    include: {
      questions: {
        include: {
          fields: true
        }
      }
    }
  });

  return {
    props: {
      messages,
      setting,
      form,
      id: id as string
    }
  };
}
