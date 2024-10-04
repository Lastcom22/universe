/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable react-hooks/exhaustive-deps */
import {
  type AlertColor,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Typography,
  TextareaAutosize,
  CircularProgress
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import Button from '@/components/ui-component/Button';
import { useSession } from 'next-auth/react';
import { type FullIdea } from './RevisionModal';
import { getPercentage } from '@/pages/admin/config/expertArea/[id]/edit';
import FlashMessage from '@/utils/flash-messages/messages';

const TechTab = ({
  idea,
  toggleToast,
  refetchIdea
}: {
  idea: FullIdea;
  toggleToast: (msg: string, sev?: AlertColor) => void;
  refetchIdea: () => Promise<void>;
}) => {
  const { data: form, isLoading } = api.revision.getTechForm.useQuery();
  const t = useTranslations('AdminExpertArea');
  const [saving, setSaving] = useState(false);
  const [openFlash, setOpenFlash] = useState(false);
  const [comment, setComment] = useState('');
  const [techOptions, setTechOptions] = useState<{ [key: string]: string | null }>({});
  const addRevision = api.revision.submitReview.useMutation();
  const commentCreate = api.comment.create.useMutation();
  const { data: session } = useSession();

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  useEffect(() => {
    if (form && session?.user) {
      const newOpts = form.questions.reduce((acc, q) => {
        return {
          ...acc,
          [q.id]: idea.revisions.find((ir) => ir.userId === session.user.id && ir.expertField.questionId === q.id)?.expertFieldId ?? null
        };
      }, techOptions as { [key: string]: string | null });
      setTechOptions(newOpts);

      const revision = idea.revisions.find((c) => c.userId === session.user.id && c.formId === form.id);
      const commentBody = revision?.comment?.body ?? '';
      setComment(commentBody);
    }
  }, [form]);

  const CreateComment = async () => {
    if (Object.values(techOptions).every((value) => value !== null)) {
      setOpenFlash(false);
      try {
        if (!session?.user || !form) {
          return;
        }

        setSaving(true);
        const commentObject = comment
          ? await commentCreate.mutateAsync({
              body: comment,
              ideaId: idea.id,
              isContribution: false,
              type: 'REVISION',
              userId: session.user.id
            })
          : null;

        await doAddRevision(commentObject?.id);
      } catch (error) {
        console.error(error);
        toggleToast(t('comment_error'), 'error');
      } finally {
        setSaving(false);
      }
    } else {
      setOpenFlash(true);
    }
  };

  const doAddRevision = async (idComment?: string | null) => {
    try {
      if (!session?.user || !form) {
        return;
      }
      await addRevision.mutateAsync(
        Object.keys(techOptions).map((opt) => {
          return {
            userId: session.user.id,
            type: form.type,
            ideaId: idea.id,
            commentId: idComment ?? undefined,
            formId: form.id,
            expertFieldId: techOptions[opt]!
          };
        })
      );
      toggleToast(t('revision_added'), 'success');
      await refetchIdea();
    } catch (error) {
      console.error(error);
      toggleToast(t('revision_error'), 'error');
    }
  };

  if (!form && isLoading) {
    return <Loader />;
  }
  if (!isLoading && !form) {
    return <>{t('no_active_form')}</>;
  }

  const total = form!.questions.reduce((acc, item) => acc + item.weight, 0);
  const elems = form!.questions.length;

  return (
    <div>
      <h2>{form!.name}</h2>
      {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open severity="error" title={t('flashMessage.title')} />}
      <div className="my-5 grid w-full grid-cols-1 gap-6 p-4 sm:grid-cols-2 md:grid-cols-3">
        {form!.questions.map((q) => {
          return (
            <div key={q.id} className="flex-1 rounded-lg p-2">
              <FormControl>
                <FormLabel className="text-sm font-bold text-gray-700">
                  {q.name}: {q.weight} ({getPercentage(q.weight, total, elems)})
                </FormLabel>
                <RadioGroup
                  className="my-2"
                  value={techOptions[q.id] ?? ''}
                  onChange={(ev, val) => {
                    setTechOptions((prev) => ({ ...prev, [q.id]: val }));
                  }}
                >
                  {q.fields
                    .sort((a, b) => b.weight - a.weight)
                    .map((f) => {
                      return (
                        <FormControlLabel
                          key={f.id}
                          control={<Radio />}
                          label={
                            <Typography variant="body2" className="text-gray-500">
                              {f.name}
                            </Typography>
                          }
                          value={f.id}
                        />
                      );
                    })}
                </RadioGroup>
              </FormControl>
            </div>
          );
        })}
      </div>
      <div className="my-5">
        <Typography variant="subtitle1">{t('techTab.Comments')}</Typography>
        <TextareaAutosize
          placeholder={t('techTab.placeholderComment')}
          value={comment}
          className="min-h-66 w-full border border-solid border-gray-300 p-4"
          onChange={(e) => setComment(e.target.value)}
        />
        <Typography variant="caption" display="block" gutterBottom>
          {t('techTab.descriptionComment')}
        </Typography>
      </div>
      {saving && (
        <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black bg-opacity-25">
          <CircularProgress className="text-secondary" />
        </div>
      )}
      <div className="my-5 mt-8 flex justify-end">
        <Button disabled={saving} label={t('save')} onClick={CreateComment} />
      </div>
    </div>
  );
};

export default TechTab;
