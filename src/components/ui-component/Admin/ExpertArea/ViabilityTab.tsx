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
  TextareaAutosize
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { Button } from '@mui/material';
import { useSession } from 'next-auth/react';
import { type FullIdea } from './RevisionModal';

const ViabilityTab = ({
  idea,
  toggleToast,
  refetchIdea
}: {
  idea: FullIdea;
  toggleToast: (msg: string, sev?: AlertColor) => void;
  refetchIdea: () => Promise<void>;
}) => {
  const { data: form, isLoading } = api.revision.getViabilityForm.useQuery();
  const [saving, setSaving] = useState(false);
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
    setSaving(true);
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
        return refetchIdea();
      })
      .catch((err) => {
        console.error(err);
        toggleToast(t('revision_error'), 'error');
      })
      .finally(() => {
        setSaving(false);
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
                  className='text-xs'
                  value={viabilityOptions[q.id] ?? ''}
                  onChange={(ev, val) => {
                    setViabilityOptions((prev) => ({ ...prev, [q.id]: val }));
                  }}
                >
                  {q.fields
                    .sort((a, b) => b.weight - a.weight)
                    .map((f) => {
                      return <FormControlLabel key={f.id} control={<Radio />} label={f.name} value={f.id} />;
                    })}
                </RadioGroup>
              </FormControl>
            </div>
          );
        })}
      </div>
      <div className="my-5">
        <Typography variant="subtitle1">{t("viabilityTab.Comments")}</Typography>
        <TextareaAutosize
          placeholder={t("viabilityTab.placeholderComment")}
          className="min-h-66 w-full border border-solid border-gray-300 p-4"
        />
        <Typography variant="caption" display="block" gutterBottom>
          {t("viabilityTab.descriptionComment")}
        </Typography>
      </div>
      {saving && <Loader />}
      <Button disabled={saving} className="btn-bo" onClick={doAddRevision}>{t('save')}</Button>
    </div>
  );
};
export default ViabilityTab;
