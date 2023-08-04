/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import { type AlertColor, Dialog, DialogContent, Tab, Tabs } from '@mui/material';
import TabPanel from '@/components/ui-component/TabPanel';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import { api } from '@/utils/api';
import type {
  Category,
  Comment,
  ExpertAnswer,
  ExpertForm,
  ExpertFormField,
  ExpertFormQuestion,
  Idea,
  IdeaTag,
  IdeaToLanguage,
  IdeaToUser,
  Language,
  LifeCycle,
  User
} from '@prisma/client';
import Loader from '@/components/ui-component/Loader';
import withSnackbar from '@/hoc/withSnackbar';
import ViabilityTab from './ViabilityTab';
import TechTab from './TechTab';
import RevisionTab from './RevisionTab';
import Button from '@/components/ui-component/Button';

export type FormQuestion = ExpertFormQuestion & {
  form: ExpertForm & { questions: (ExpertFormQuestion & { fields: ExpertFormField[] })[] };
};
export type FullField = ExpertFormField & {
  questions: FormQuestion;
};
export type FullIdea = Idea & {
  category: Category;
  comments: Comment[];
  ideaInfo: (IdeaToLanguage & {
    language: Language;
  })[];
  createdBy: User;
  status: LifeCycle;
  userInteractions: IdeaToUser[];
  tags: IdeaTag[];
  authors: User[];
  revisions: (ExpertAnswer & {
    expertField: FullField;
    user: User;
  })[];
};

const GeneralTab = ({ idea, updateIdea }: { idea: FullIdea, updateIdea: (idea: FullIdea) => void}) => {
  const t = useTranslations('AdminExpertArea');
  const { data: categories, isLoading: isLoadingCategories } = api.category.getAll.useQuery();
  const { data: lifeCycleData, isLoading: isLoadingLifeCycle } = api.lifeCycle.getAll.useQuery();
  const update = api.ideas.update.useMutation();
  const [category, setCategory] = useState(idea?.categoryId ?? '');
  const [lifeCycle, setLifeCycle] = useState(idea.statusId ?? '');
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setCategory(idea?.categoryId ?? '');
  }, [idea]);

  const doSave = () => {
    setLoading(true)
    update.mutateAsync({
      id: idea.id,
      statusId: lifeCycle,
      categoryId: category,
      createdById: idea.createdById
    })
    .then(() => {
      updateIdea({
        ...idea, 
        statusId: lifeCycle, 
        status: lifeCycleData!.find((lcd) => lcd.id === lifeCycle)!,
        categoryId: category,
        category: categories!.find((ct) => ct.id === category)!
      })
    })
    .catch((err) => {
      console.log(err)
    }).finally(() => {
      setLoading(false)
    })
  }

  return (
    <>
      <h2>{t('modify')}</h2>
      <div>
        {!isLoadingCategories && (
          <SelectWithTitle
            id="select-category"
            value={category}
            options={categories?.map((c) => ({ text: c.name, value: c.id })) ?? []}
            label={t('category')}
            onChange={(val) => setCategory(val)}
          />
        )}
      </div>
      <div>
        {!isLoadingLifeCycle && (
          <SelectWithTitle
            id="select-status"
            value={lifeCycle}
            onChange={(val) => setLifeCycle(val)}
            options={lifeCycleData?.map((lc) => ({ text: lc.name, value: lc.id })) ?? []}
            label={t('status')}
          />
        )}
      </div>
      <Button disabled={loading} label={t('save')} onClick={doSave} />
    </>
  );
};

const RevisionModal = ({
  open,
  evaluatingIdea,
  setOpen,
  toggleToast,
  updateIdea
}: {
  open: boolean;
  evaluatingIdea: string | null;
  setOpen: (opn: boolean) => void;
  toggleToast: (msg: string, sev?: AlertColor) => void;
  updateIdea: (idea: FullIdea) => void
}) => {
  const [evaluationTab, setEvalutaionTab] = useState(0);
  const t = useTranslations('AdminExpertArea');

  const { data, isLoading, refetch } = api.ideas.getIdeaWithRevisions.useQuery({ id: evaluatingIdea ?? '' });

  return (
    <Dialog
      open={open}
      fullWidth
      maxWidth={'xl'}
      onClose={() => {
        setEvalutaionTab(0);
        setOpen(false);
      }}
    >
      <DialogContent>
        <Tabs value={evaluationTab} onChange={(_, val: number) => setEvalutaionTab(val)}>
          <Tab label={t('general')} />
          <Tab label={t('viability_revision')} />
          <Tab label={t('tech_revision')} />
          <Tab label={t('revisions')} />
          <Tab label={t('comment_historic')} />
          <Tab label={t('historic')} />
        </Tabs>
        <TabPanel value={evaluationTab} index={0}>
          {isLoading && <Loader />}
          {data && <GeneralTab idea={data} updateIdea={updateIdea} />}
        </TabPanel>
        <TabPanel value={evaluationTab} index={1}>
          {isLoading && <Loader />}
          {data && (
            <ViabilityTab
              idea={data}
              toggleToast={toggleToast}
              refetchIdea={async () => {
                await refetch();
              }}
            />
          )}
        </TabPanel>
        <TabPanel value={evaluationTab} index={2}>
          {isLoading && <Loader />}
          {data && (
            <TechTab
              idea={data}
              toggleToast={toggleToast}
              refetchIdea={async () => {
                await refetch();
              }}
            />
          )}
        </TabPanel>
        <TabPanel value={evaluationTab} index={3}>
          {isLoading && <Loader />}
          {data && <RevisionTab idea={data} />}
        </TabPanel>
        <TabPanel value={evaluationTab} index={4}>
          comment
        </TabPanel>
        <TabPanel value={evaluationTab} index={5}>
          historic
        </TabPanel>
      </DialogContent>
    </Dialog>
  );
};

export default withSnackbar(RevisionModal);
