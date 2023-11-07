/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import { type AlertColor, Dialog, DialogContent, DialogTitle, IconButton, Divider, Tab, Tabs } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import TabPanel from '@/components/ui-component/TabPanel';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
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
import InfoIdea from './InfoIdeas';
import GeneralTab from './GeneralTab';
import CommentHistoric from './CommentsHistoric'
import Historic from './Historic';

export type FormQuestion = ExpertFormQuestion & {
  form: ExpertForm & { questions: (ExpertFormQuestion & { fields: ExpertFormField[] })[] };
};
export type FullField = ExpertFormField & {
  questions: FormQuestion;
};
export type FullIdea = Idea & {
  category: Category;
  comments: Array<Comment & { user: User }>;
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
  console.log(data)
  return (
    <Dialog
      open={open}
      fullWidth
      disablePortal
      maxWidth={'lg'}
      onClose={() => {
        setEvalutaionTab(0);
        setOpen(false);
      }}
    >
      <DialogTitle sx={{ m: 0, p: 2 }}>
        {data?.ideaInfo.map((info) => info.title) ?? ''}
        <IconButton
          aria-label="close"
          onClick={() => {
            setEvalutaionTab(0);
            setOpen(false);
          }}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent>
        {data && (
          <InfoIdea idea={data} />
        )}
        <Tabs value={evaluationTab} onChange={(_, val: number) => setEvalutaionTab(val)}>
          <Tab label={t('general')} />
          <Tab label={t('viability_revision')} />
          <Tab label={t('tech_revision')} />
          <Tab label={t('revisions')} />
          <Tab label={t('comment_historic')} />
          <Tab label={t('historic')} />
        </Tabs>
        <TabPanel value={evaluationTab} index={0} className='border border-solid border-gray p-3 mt-2'>
          {isLoading && <Loader />}
          {data && <GeneralTab idea={data} updateIdea={updateIdea} />}
        </TabPanel>
        <TabPanel value={evaluationTab} index={1} className='border border-solid border-gray p-3 mt-2'>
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
        <TabPanel value={evaluationTab} index={2} className='border border-solid border-gray mt-2'>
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
        <TabPanel value={evaluationTab} index={3} className='border border-solid border-gray mt-2'>
          {isLoading && <Loader />}
          {data && <RevisionTab idea={data} />}
        </TabPanel>
        <TabPanel value={evaluationTab} index={4} className='border border-solid border-gray mt-2'>
          {isLoading && <Loader />}
          {data && <CommentHistoric idea={data} />}
        </TabPanel>
        <TabPanel value={evaluationTab} index={5} className='border border-solid border-gray mt-2'>
          {isLoading && <Loader />}
          {data && <Historic idea={data} />}
        </TabPanel>
      </DialogContent>
    </Dialog >
  );
};

export default withSnackbar(RevisionModal);
