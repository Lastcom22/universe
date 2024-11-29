/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';
import { InputLabel, Button } from '@mui/material';

import { api } from '@/utils/api';
import { type dataAbuseReportType } from '@/pages/admin/config/abuseReportType/[id]/edit';
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import LanguageTabs from '@/components/ui-component/LanguageTabs';
import FlashMessage from '@/utils/flash-messages/messages';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import TabPanel from '@/components/ui-component/TabPanel';
import AbuseTypeFormInfo from './AbuseReportTypeInfo';
import { optionsNameTypeAbuse } from './constants';

type LanguageInputInfo = {
    languageId: string;
    info: {
      title: string | undefined;
    };
  };  

const AbuseReportTypeForm = ({
    data,
    mode,
    toggleToast,
    getLanguageId
  }: {
    data?: dataAbuseReportType;
    mode: 'create' | 'edit';
  } & WithSnackbarProps &
    WithLanguageProps) => {
    const languageId = getLanguageId();
    const { data: languageData } = api.language.getAll.useQuery();
  
    const createAbuseReportType = api.abuseReportType.create.useMutation();
    const updateAbuseReportType = api.abuseReportType.update.useMutation();
  
    const router = useRouter();
    const t = useTranslations('AdminConfig.AbuseReportTypes.CreateReportType');
  
    const [typeName, setTypeName] = useState(mode === 'edit' ? data?.typeName ?? '' : '');
    const [value, setValue] = useState(0);
    const [openFlash, setOpenFlash] = useState(false);
  
    const initialLanguageInputs = mode === 'edit' && data?.abuseReportTypeInfo 
      ? data.abuseReportTypeInfo.map((info) => ({
          languageId: info.languageId,
          info: { title: info.title ?? '' }
        }))
      : ([] as LanguageInputInfo[]);
  
    const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>(initialLanguageInputs);
    const [languageIds, setLanguageIds] = useState<string[]>(mode === 'edit' ? [...data!.abuseReportTypeInfo.map((x) => x.languageId)]: [languageId]);
  
    useEffect(() => {
      if (!languageIds.includes(languageId)) {
        setLanguageIds((prev) => [...prev, languageId]);
      }
    }, [languageId]);
  
    const languageOptions = useMemo(() => {
      return (
        languageData?.reduce((acc, elem) => {
          return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
        }, [] as SelectInput[]) ?? []
      );
    }, [languageData, languageIds]);
  
    const manageLanguageInputs = ({ langId, title }: { langId: string; title?: string }) => {
      const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);
  
      if (langInputIndex === -1) {
        setLanguageInputs((prev) => [...prev, { languageId: langId, info: { title } }]);
      } else {
        const newInputs = [...languageInputs];
        newInputs[langInputIndex] = {
          languageId: langId,
          info: {
            title: title ?? languageInputs[langInputIndex]?.info.title
          }
        };
        setLanguageInputs(newInputs);
      }
    };
  
    const doSave = async () => {
      if (languageInputs.length === 0 || languageInputs.some((input) => !input?.info.title) || !typeName) {
        setOpenFlash(true);
        return;
      }
  
      try {
        if (mode === 'create') {
          await createAbuseReportType.mutateAsync({
            abuseReportTypeInfo: languageInputs,
            typeName
          });
        } else if (mode === 'edit') {
          await updateAbuseReportType.mutateAsync({
            id: data!.id!,
            abuseReportTypeInfo: languageInputs,
            typeName
          });
        }
        router.back();
    } catch (err: unknown) {
        if (err instanceof Error) {
          toggleToast(err.message);
        } else {
          toggleToast('An unknown error occurred');
        }
      }
    };
  
    const removeLanguage = (id: string) => {
      setLanguageIds((prev) => prev.filter((x) => x !== id));
      setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
      setValue(value - 1);
    };
  
    return (
      <div className="w-full bg-white px-5 py-10 shadow shadow-gray-400">
        {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
        <ArticleWithTitle title={mode === 'create' ? t('AddAbuseReportType') : t('guard')} />
        <LanguageTabs
          languageData={languageData}
          languageIds={languageIds}
          languageId={languageId}
          languageOptions={languageOptions}
          value={value}
          setValue={setValue}
          removeLanguage={removeLanguage}
          setLanguageIds={setLanguageIds}
        />
        {languageData
          ?.filter((x) => languageIds.includes(x.id))
          .map((lang, i) => (
            <TabPanel value={value} index={i} key={lang.abbreviation} className="mb-5">
              <InputLabel>{lang.name}</InputLabel>
              <AbuseTypeFormInfo
                language={lang}
                manageValues={manageLanguageInputs}
                languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
              />
            </TabPanel>
          ))}
  
        <SelectWithTitle
          title={t('TypeName')}
          required={true}
          value={typeName}
          onChange={(val) => setTypeName(val)}
          className="rounded-md border-2 px-4 focus:outline-none"
          id="contest-select"
          options={optionsNameTypeAbuse}
          containerClassName="border-b"
        />
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button onClick={doSave} className="border-solid border-blue-400 bg-blue-500 text-white hover:border hover:bg-blue-900">
            {t('guard')}
          </Button>
  
          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('Cancel')}
          </Button>
        </div>
      </div>
    );
  };
  
  export default withSnackbar(withLanguage(AbuseReportTypeForm));
  