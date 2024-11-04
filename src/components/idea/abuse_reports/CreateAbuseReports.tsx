import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import TitleRequired from '@/components/ui-component/TitleRequired';
import { TextareaAutosize } from '@mui/material';
import Button from '@/components/ui-component/Button';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { useMemo, useState } from 'react';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useRouter } from 'next/router';
import { type TypeItemReport } from '@prisma/client';
import FlashMessage from '@/utils/flash-messages/messages';

const CreateAbuseReport = ({ getLanguageId, id, type }: { id: string; type: TypeItemReport } & WithLanguageProps) => {
  const t = useTranslations('AbuseReport');
  const [abuseReportType, setAbuseReportType] = useState('');
  const [reason, setReason] = useState('');
  const router = useRouter();
  const [openFlash, setOpenFlash] = useState(false);
  const langId = getLanguageId();

  const CreateAbuseReport = api.abuseReport.create.useMutation();

  const { data: AbuseReportType, isLoading: isLoadingType } = api.abuseReportType.getAll.useQuery();

  const optionsAbuseTypes: SelectInput[] = useMemo(() => {
    return (
      AbuseReportType?.reduce((acc: SelectInput[], item) => {
        const nameAbuseTypeToLang =
          item.abuseReportTypeInfo.find((type) => type.languageId === langId)?.title ?? item.abuseReportTypeInfo[0]?.title;
        return [...acc, { value: item.id, text: nameAbuseTypeToLang ?? '' }];
      }, [] as SelectInput[]) ?? []
    );
  }, [AbuseReportType, langId]);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  if (isLoadingType) {
    return <>....</>;
  }

  const doSave = () => {
    if (!reason || !abuseReportType) {
      setOpenFlash(true);
      return;
    }

    CreateAbuseReport.mutateAsync({
      idAbuseReportType: abuseReportType,
      objectId: id,
      reason: reason,
      type: type
    })
      .then(() => router.back())
      .catch((err) => console.log(err));
  };

  return (
    <div className="flex justify-center">
      <div className="h-1/2 max-w-2xl sm:w-1/2">
        {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open severity="error" message={t('flashMessage.title')} />}
        <h1 className="mb-4 flex justify-center text-2xl font-bold">{t('title')}</h1>
        <div className="space-y-4 rounded-md bg-white p-6 shadow-lg">
          <h4 className="mb-4 flex">{t('description')}</h4>
          <div className="flex rounded-md border-b p-2">
            <SelectWithTitle
              title={t('type')}
              label={t('descType')}
              required={true}
              onChange={(val) => setAbuseReportType(val)}
              className="rounded-md border-2 px-4 focus:outline-none"
              id="Category-select"
              options={optionsAbuseTypes}
            />
          </div>
          <TitleRequired title={t('reason')} required={true} />
          <TextareaAutosize
            required={true}
            id="create-idea-describe"
            className={`my-2 block w-full rounded-md border-2 border-[#ccc] p-1 px-4 py-2 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee]`}
            minRows={8}
            onChange={(val) => setReason(val.target.value)}
          />
          <Button classButton="text-white w-full" label={t('send')} onClick={doSave} />
        </div>
      </div>
    </div>
  );
};

export default withLanguage(CreateAbuseReport);
