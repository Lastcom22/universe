import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import { Button } from '@mui/material';
import { useTranslations } from 'next-intl';
import type { IdeaExtraField } from '@prisma/client';
import { TextField } from '@mui/material';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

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
  const t = useTranslations('CreateEditExtraFields');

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

const DetailIdeaExtraField = ({ ideaExtrafield }: { ideaExtrafield: IdeaExtraField }) => {
  const t = useTranslations('CreateEditExtraFields');
  const router = useRouter();
  const langUser = useUserLanguage();

  const editIdeaExtraField = (id: string) => {
    router.push(`/admin/config/ideaExtraFields/${id}/edit`).catch((err) => console.log(err));
  };

  const removeExtra = api.ideaExtraField.delete.useMutation();

  const removeExtraField = (id: string) => {
    removeExtra
      .mutateAsync({
        id: id
      })
      .then(() => router.push('/config/ideaExtraFields'))
      .catch((err) => console.log(err));
  };

  return (
    <>
      <div className="flex w-full justify-between gap-2">
        <h2>{ideaExtrafield.title}</h2>
        <div className="flex justify-between gap-2">
          <Button className="btn-bo" onClick={() => editIdeaExtraField(ideaExtrafield.id)}>
            {t('edit')}
          </Button>
          <Button className="btn-bo" onClick={() => removeExtraField(ideaExtrafield.id)}>
            {t('delete')}
          </Button>
        </div>
      </div>
      <div className="w-full rounded bg-white p-5 text-gray-600">
        <h3>{t('details')}</h3>
        <hr className="my-3" />
        <TextEntry label={'id'} value={ideaExtrafield.id} />
        <hr className="my-3" />
        <TextEntry label={'title'} value={ideaExtrafield.title} />
        <hr className="my-3" />
        <TextEntry label={'type'} value={ideaExtrafield.type} />
        <hr className="my-3" />
        <TextEntry label={'createdAt'} value={DateTimeFormat(new Date(ideaExtrafield.createdAt), langUser[1])} />
        <hr className="my-3" />
        <TextEntry label={'updatedAt'} value={DateTimeFormat(new Date(ideaExtrafield.updatedAt), langUser[1])} />
        <hr className="my-3" />
        <TextEntry label={'options'} value={ideaExtrafield.options} />
      </div>
    </>
  );
};

export default DetailIdeaExtraField;
