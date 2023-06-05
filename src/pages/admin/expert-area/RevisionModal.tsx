/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  type AlertColor,
  Dialog,
  DialogContent,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Tab,
  Tabs
} from '@mui/material';
import TabPanel from '@/components/ui-component/TabPanel';
import { useEffect, useMemo, useState } from 'react';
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
  LifeCycle,
  User
} from '@prisma/client';
import Loader from '@/components/ui-component/Loader';
import Button from '@/components/ui-component/Button';
import withSnackbar from '@/hoc/withSnackbar';
import { useSession } from 'next-auth/react';

const GeneralTab = ({ idea }: { idea: FullIdea }) => {
  const t = useTranslations('AdminExpertArea');
  const { data: categories, isLoading: isLoadingCategories } = api.category.getAll.useQuery();
  const [category, setCategory] = useState(idea?.categoryId ?? '');

  useEffect(() => {
    setCategory(idea?.categoryId ?? '');
  }, [idea]);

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
          />
        )}
      </div>
    </>
  );
};

const TechTab = ({ idea, toggleToast }: { idea: FullIdea; toggleToast: (msg: string, sev?: AlertColor) => void }) => {
  const { data: form, isLoading, refetch } = api.revision.getTechForm.useQuery();
  const t = useTranslations('AdminExpertArea');
  const [techOptions, setTechOptions] = useState<{ [key: string]: string | null }>({});
  const addRevision = api.revision.submitReview.useMutation();
  const { data: session } = useSession();

  useEffect(() => {
    if (form && session?.user) {
      const newOpts = form.questions.reduce((acc, q) => {
        return {
          ...acc,
          [q.id]: idea.revisions.find((ir) => ir.userId === session.user.id && ir.expertField.questionId === q.id)?.expertFieldId ?? null
        };
      }, techOptions as { [key: string]: string | null });
      setTechOptions(newOpts);
    }
  }, [form, session]);

  const doAddRevision = () => {
    if (!session?.user || !form) {
      return;
    }
    addRevision
      .mutateAsync(
        Object.keys(techOptions).map((opt) => {
          return {
            userId: session.user.id,
            type: form.type,
            ideaId: idea.id,
            formId: form.id,
            expertFieldId: techOptions[opt]!
          };
        })
      )
      .then(() => {
        toggleToast(t('revision_added'), 'success');
        return refetch();
      })
      .catch((err) => {
        console.error(err);
        toggleToast(t('revision_error'), 'error');
      });
  };

  if (!form && isLoading) {
    return <Loader />;
  }
  if (!isLoading && !form) {
    return <>{t('no_active_form')}</>;
  }

  return (
    <div>
      <h2>{form!.name}</h2>
      <div className="my-5 flex w-full justify-center gap-10">
        {form!.questions.map((q) => {
          return (
            <div key={q.id} className={'flex-1'}>
              <FormControl>
                <FormLabel>{q.name}</FormLabel>
                <RadioGroup
                  value={techOptions[q.id] ?? ''}
                  onChange={(ev, val) => {
                    setTechOptions((prev) => ({ ...prev, [q.id]: val }));
                  }}
                >
                  {q.fields.sort((a, b) => b.weight - a.weight).map((f) => {
                    return <FormControlLabel key={f.id} control={<Radio />} label={f.name} value={f.id} />;
                  })}
                </RadioGroup>
              </FormControl>
            </div>
          );
        })}
      </div>
      <Button label={t('save')} onClick={doAddRevision} />
    </div>
  );
};

const ViabilityTab = ({ idea, toggleToast }: { idea: FullIdea; toggleToast: (msg: string, sev?: AlertColor) => void }) => {
  const { data: form, isLoading, refetch } = api.revision.getViabilityForm.useQuery();
  const t = useTranslations('AdminExpertArea');
  const [viabilityOptions, setViabilityOptions] = useState<{ [key: string]: string | null }>({});
  const addRevision = api.revision.submitReview.useMutation();
  const { data: session } = useSession();

  useEffect(() => {
    if (form && session?.user) {
      const newOpts = form.questions.reduce((acc, q) => {
        return {
          ...acc,
          [q.id]: idea.revisions.find((ir) => ir.userId === session.user.id && ir.expertField.questionId === q.id)?.expertFieldId ?? null
        };
      }, viabilityOptions as { [key: string]: string | null });
      setViabilityOptions(newOpts);
    }
  }, [form, session]);

  const doAddRevision = () => {
    if (!session?.user || !form) {
      return;
    }
    addRevision
      .mutateAsync(
        Object.keys(viabilityOptions).map((opt) => {
          return {
            userId: session.user.id,
            type: form.type,
            ideaId: idea.id,
            formId: form.id,
            expertFieldId: viabilityOptions[opt]!
          };
        })
      )
      .then(() => {
        toggleToast(t('revision_added'), 'success');
        return refetch();
      })
      .catch((err) => {
        console.error(err);
        toggleToast(t('revision_error'), 'error');
      });
  };

  if (!form && isLoading) {
    return <Loader />;
  }
  if (!isLoading && !form) {
    return <>{t('no_active_form')}</>;
  }

  return (
    <div>
      <h2>{form!.name}</h2>
      <div className="my-5 flex w-full justify-center gap-10">
        {form!.questions.map((q) => {
          return (
            <div key={q.id} className={'flex-1'}>
              <FormControl>
                <FormLabel>{q.name}</FormLabel>
                <RadioGroup
                  value={viabilityOptions[q.id] ?? ''}
                  onChange={(ev, val) => {
                    setViabilityOptions((prev) => ({ ...prev, [q.id]: val }));
                  }}
                >
                  {q.fields.sort((a, b) => b.weight - a.weight).map((f) => {
                    return <FormControlLabel key={f.id} control={<Radio />} label={f.name} value={f.id} />;
                  })}
                </RadioGroup>
              </FormControl>
            </div>
          );
        })}
      </div>
      <Button label={t('save')} onClick={doAddRevision} />
    </div>
  );
};

type FullIdea = Idea & {
  category: Category;
  ideaInfo: IdeaToLanguage[];
  comments: Comment[];
  createdBy: User;
  status: LifeCycle;
  userInteractions: IdeaToUser[];
  tags: IdeaTag[];
  authors: User[];
  revisions: (ExpertAnswer & {
    expertField: ExpertFormField & { questions: ExpertFormQuestion & { form: ExpertForm & { questions: ExpertFormQuestion[] } } };
  })[];
};

const calculateAverage = (
  totalUsers: number,
  formAnswers: (ExpertAnswer & {
    expertField: ExpertFormField & { questions: ExpertFormQuestion & { form: ExpertForm & { questions: ExpertFormQuestion[] } } };
  })[]
) => {

  return (
    (formAnswers.reduce((acc, item) => {
      const sw = item.expertField.questions.form.questions.reduce((total, w) => total + w.weight,0)
      const swv = item.expertField.weight * item.expertField.questions.weight
      const weightOfQ = item.expertField.questions.weight * 100 / sw
      console.log({sw, swv, weightOfQ, qw: item.expertField.weight});
      return acc + (swv* weightOfQ);
    }, 0) *
    totalUsers
    )
  );
};

const Revisions = ({ idea }: { idea: FullIdea }) => {
  const t = useTranslations('AdminExpertArea');

  const revisions = useMemo(
    () =>
      idea.revisions.reduce(
        (acc, item) => ({ ...acc, [item.userId]: [...(acc.hasOwnProperty(item.userId) ? acc[item.userId]! : []), item] }),
        {} as {
          [key: string]: (ExpertAnswer & {
            expertField: ExpertFormField & { questions: ExpertFormQuestion & { form: ExpertForm & { questions: ExpertFormQuestion[] } } };
          })[];
        }
      ),
    [idea]
  );

  const totalRevisions = useMemo(() => Object.keys(revisions).length, [revisions]);
  const viabilityAverage = useMemo(() => {
    const viabilityRevisions = idea.revisions.reduce((acc, item) => {
      if (item.type !== 'VIABILITY') return acc;
      return [...acc, item];
    }, [] as (ExpertAnswer & { expertField: ExpertFormField & { questions: ExpertFormQuestion & { form: ExpertForm & { questions: ExpertFormQuestion[] } } } })[]);

    const totalViabilityRevisions = Object.keys(
      viabilityRevisions.reduce((acc, item) => ({ ...acc, [item.userId]: item.userId }), {} as { [key: string]: string })
    ).length;

    return calculateAverage(totalViabilityRevisions, viabilityRevisions);
  }, [revisions]);
  
  const techAverage = useMemo(() => {
    const techRevisions = idea.revisions.reduce((acc, item) => {
      if (item.type !== 'TECH') return acc;
      return [...acc, item];
    }, [] as (ExpertAnswer & { expertField: ExpertFormField & { questions: ExpertFormQuestion & { form: ExpertForm & { questions: ExpertFormQuestion[] } } } })[]);

    const totalViabilityRevisions = Object.keys(
      techRevisions.reduce((acc, item) => ({ ...acc, [item.userId]: item.userId }), {} as { [key: string]: string })
    ).length;

    return calculateAverage(totalViabilityRevisions, techRevisions);
  }, [revisions]);

  console.log({techAverage,viabilityAverage});
  return (
    <>
      <p>
        {totalRevisions} {totalRevisions > 1 ? t('experts_have_review') : t('expert_has_review')}
      </p>
    </>
  );
};

const RevisionModal = ({
  open,
  evaluatingIdea,
  setOpen,
  toggleToast
}: {
  open: boolean;
  evaluatingIdea: string | null;
  setOpen: (opn: boolean) => void;
  toggleToast: (msg: string, sev?: AlertColor) => void;
}) => {
  const [evaluationTab, setEvalutaionTab] = useState(0);
  const t = useTranslations('AdminExpertArea');

  const { data, isLoading } = api.ideas.getIdeaWithRevisions.useQuery({ id: evaluatingIdea ?? '' });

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
          {data && <GeneralTab idea={data} />}
        </TabPanel>
        <TabPanel value={evaluationTab} index={1}>
          {isLoading && <Loader />}
          {data && <ViabilityTab idea={data} toggleToast={toggleToast} />}
        </TabPanel>
        <TabPanel value={evaluationTab} index={2}>
          {isLoading && <Loader />}
          {data && <TechTab idea={data} toggleToast={toggleToast} />}
        </TabPanel>
        <TabPanel value={evaluationTab} index={3}>
          {isLoading && <Loader />}
          {data && <Revisions idea={data} />}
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
