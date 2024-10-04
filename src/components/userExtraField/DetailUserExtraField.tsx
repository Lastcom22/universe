import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import { Button } from '@mui/material';
import { useTranslations } from 'next-intl';
import type { UserExtraField } from '@prisma/client';
import { TextField } from '@mui/material';
import parse from 'html-react-parser';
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

const DetailUserExtraField = ({ userExtraField }: { userExtraField: UserExtraField }) => {
  const t = useTranslations('CreateEditExtraFields');
  const router = useRouter();
  const langUser = useUserLanguage();

  const editUserExtraField = (id: string) => {
    router.push(`/admin/config/userExtraFields/${id}/edit`).catch((err) => console.log(err));
  };

  const goToListUserExtrafield = () => {
    router.push(`/admin/config/userExtraFields`).catch((err) => console.log(err));
  };

  const removeExtra = api.userExtraField.delete.useMutation();

  const removeExtraField = (id: string) => {
    removeExtra
      .mutateAsync({
        id: id
      })
      .then(() => goToListUserExtrafield())
      .catch((err) => console.log(err));
  };

  return (
    <>
      <div className="flex w-full justify-between gap-2">
        <h2>{userExtraField.title}</h2>
        <div>
          <Button className="btn-bo mr-2" onClick={() => editUserExtraField(userExtraField.id)}>
            {t('edit')}
          </Button>
          <Button className="btn-bo" onClick={() => removeExtraField(userExtraField.id)}>
            {t('delete')}
          </Button>
        </div>
      </div>
      <div className="w-full rounded bg-white p-5 text-gray-600">
        <h3>{t('details')}</h3>
        <hr className="my-3" />
        <TextEntry label={'id'} value={userExtraField.id} />
        <hr className="my-3" />
        <TextEntry label={'title'} value={userExtraField.title} />
        <hr className="my-3" />
        <TextEntry label={'description'} value={parse(userExtraField.description) as string} />
        <hr className="my-3" />
        <TextEntry label={'options'} value={userExtraField.options} />
        <hr className="my-3" />
        <TextEntry label={'require'} value={userExtraField.required ? 'true' : 'false'} />
        <hr className="my-3" />
        <TextEntry label={'createdAt'} value={DateTimeFormat(new Date(userExtraField.createdAt), langUser[1], 'medium')} />
        <hr className="my-3" />
        <TextEntry label={'updatedAt'} value={DateTimeFormat(new Date(userExtraField.updatedAt), langUser[1], 'medium')} />
        <hr className="my-3" />
      </div>
    </>
  );
};

export default DetailUserExtraField;
