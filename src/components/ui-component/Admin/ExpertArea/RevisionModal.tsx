/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import { type AlertColor, Dialog, DialogContent, DialogTitle, IconButton, Divider, Tab, Tabs } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import TabPanel from '@/components/ui-component/TabPanel';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import type {
  AttachmentIdea,
  Bag,
  BagToLanguage,
  Category,
  CategoryHistoric,
  Cities,
  Comment,
  Contest,
  ContestToLanguage,
  Countries,
  ExpertAnswer,
  ExpertForm,
  ExpertFormField,
  ExpertFormQuestion,
  Idea,
  IdeaTag,
  IdeaToContest,
  IdeaToUser,
  Language,
  LifeCycle,
  LifeCycleHistoric,
  Room,
  RoomToLanguage,
  Tags,
  User,
  UserDetails,
  ValueExtraField
} from '@prisma/client';
import Loader from '@/components/ui-component/Loader';
import withSnackbar from '@/hoc/withSnackbar';
import ViabilityTab from './ViabilityTab';
import TechTab from './TechTab';
import RevisionTab from './RevisionTab';
import InfoIdea from './InfoIdeas';
import GeneralTab from './GeneralTab';
import CommentHistoric from './CommentsHistoric';
import Historic from './Historic';
import IsAuthorizedEvaluate from '@/utils/evaluationPermissions/permissions';
import NotAuthorized from '../../NotAuthorized';
import { type EdgeConfig } from '@/types/edge_config';

export type FormQuestion = ExpertFormQuestion & {
  form: ExpertForm & { questions: (ExpertFormQuestion & { fields: ExpertFormField[] })[] };
};
export type FullField = ExpertFormField & {
  questions: FormQuestion;
};
export type FullIdea = Idea & {
  category: Category;
  bag?: (Bag & { bagInfo?: BagToLanguage[] }) | null;
  comments: Array<Comment & { user: User }>;
  createdBy: User & {
    details?: (UserDetails & { cities?: (Cities & { Countries?: Countries }) | null }) | null;
    valueExtraFields?: ValueExtraField[];
  };
  ideaToContest?: (IdeaToContest & { contest: Contest & { contestInfo: (ContestToLanguage & { language: Language })[] } })[];
  status: LifeCycle;
  Room?: Room & { roomInfo: (RoomToLanguage & { language: Language })[] };
  attachments: AttachmentIdea[];
  userInteractions?: IdeaToUser[];
  tags: IdeaTag[];
  tag?: Tags;
  authors: User[];
  valueExtraField?: ValueExtraField[];
  lifeCycleHistoric: (LifeCycleHistoric & { user: User; status: LifeCycle })[];
  CategoryHistoric: (CategoryHistoric & { user: User; category: Category })[];
  revisions: (ExpertAnswer & {
    expertField: FullField;
    user: User;
    comment: Comment;
  })[];
};

const RevisionModal = ({
  open,
  evaluatingIdea,
  setting,
  setOpen,
  toggleToast,
  updateIdea
}: {
  open: boolean;
  setting: EdgeConfig;
  evaluatingIdea: string | null;
  setOpen: (opn: boolean) => void;
  toggleToast: (msg: string, sev?: AlertColor) => void;
  updateIdea: (idea: FullIdea) => void;
}) => {
  const [evaluationTab, setEvalutaionTab] = useState(0);
  const { data, isLoading, refetch } = api.ideas.getIdeaWithRevisions.useQuery({ id: evaluatingIdea ?? '' });
  const t = useTranslations('AdminExpertArea');
  const { data: userMe } = api.users.me.useQuery();

  if (!userMe) return <>...</>;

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
      {IsAuthorizedEvaluate(data, userMe) === false && (
        <div className="p-16">
          <NotAuthorized />
        </div>
      )}
      {IsAuthorizedEvaluate(data, userMe) && (
        <>
          <DialogTitle sx={{ m: 0, p: 2 }}>
            {data?.title ?? ''}
            <IconButton
              aria-label="close"
              onClick={() => {
                setEvalutaionTab(0);
                setOpen(false);
              }}
              sx={{
                position: 'absolute',
                right: 8,
                top: 8
              }}
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent>
            {data && <InfoIdea idea={data} />}
            <Tabs
              value={evaluationTab}
              onChange={(_, val: number) => setEvalutaionTab(val)}
              scrollButtons="auto"
              variant="scrollable"
              allowScrollButtonsMobile
            >
              <Tab label={t('general')} />
              <Tab label={t('viability_revision')} />
              <Tab label={t('tech_revision')} />
              <Tab label={t('revisions')} />
              <Tab label={t('comment_historic')} />
              <Tab label={t('historic')} />
            </Tabs>
            <TabPanel value={evaluationTab} index={0} className="border-gray mt-2 border border-solid p-3">
              {isLoading && <Loader />}
              {data && (
                <GeneralTab
                  idea={data}
                  updateIdea={updateIdea}
                  refetchIdea={async () => {
                    await refetch();
                  }}
                />
              )}
            </TabPanel>
            <TabPanel value={evaluationTab} index={1} className="border-gray mt-2 border border-solid p-3">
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
            <TabPanel value={evaluationTab} index={2} className="border-gray mt-2 border border-solid">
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
            <TabPanel value={evaluationTab} index={3} className="border-gray mt-2 border border-solid">
              {isLoading && <Loader />}
              {data && <RevisionTab idea={data} />}
            </TabPanel>
            <TabPanel value={evaluationTab} index={4} className="border-gray mt-2 border border-solid">
              {isLoading && <Loader />}
              {data && (
                <CommentHistoric
                  idea={data}
                  setting={setting}
                  refetchIdea={async () => {
                    await refetch();
                  }}
                />
              )}
            </TabPanel>
            <TabPanel value={evaluationTab} index={5} className="border-gray mt-2 border border-solid">
              {isLoading && <Loader />}
              {data && <Historic idea={data} />}
            </TabPanel>
          </DialogContent>
        </>
      )}
    </Dialog>
  );
};

export default withSnackbar(RevisionModal);
