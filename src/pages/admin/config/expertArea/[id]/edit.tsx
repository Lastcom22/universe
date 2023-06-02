import BreadcrumbsIdea from '@/components/ui-component/Breadcrumbs';
import Button from '@/components/ui-component/Button';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import type { ExpertForm, ExpertFormField, ExpertFormQuestion } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { type ReactElement } from 'react';
import Admin from '..';

type FullQuestion = ExpertFormQuestion & { fields: ExpertFormField[] };

const Question = ({ question }: { question: FullQuestion }) => {
  const t = useTranslations('AdminConfig');
  return (
    <div className="h-fit bg-white p-5">
      <h2 className="text-lg font-semibold">
        {question.name} | {t('weight')}: {question.weight}
      </h2>
      <div className="mt-8">
        {question.fields.map((field) => {
          return (
            <div key={field.id} className="flex">
              <div className="flex-1">{field.name}</div>
              <div>{field.weight}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const EditExpertForm = ({ form, id }: { form: ExpertForm & { questions: FullQuestion[] }; id: string }) => {
  const t = useTranslations('AdminConfig');
  const router = useRouter();
  return (
    <>
      <BreadcrumbsIdea />
      <h1>{form.name}</h1>
      <Button
        primary
        label={t('add_new_question')}
        onClick={() => {
          router.push(`/admin/config/expertArea/${id}/create`);
        }}
      />
      <div className="flex w-full justify-center gap-10" style={{ height: 800 }}>
        {form.questions.map((question) => (
          <Question key={question.id} question={question} />
        ))}
      </div>
    </>
  );
};

export default EditExpertForm;
EditExpertForm.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
EditExpertForm.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, EditExpertForm.messages);

  const { id } = context.query;

  const form = await prisma.expertForm.findUniqueOrThrow({
    where: {
      id: id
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
      form,
      id
    }
  };
}
