/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import {
    InputLabel,
    Button,
    FormControlLabel,
    FormGroup,
    Checkbox,
    CircularProgress
  } from '@mui/material';

import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { api } from '@/utils/api';
import { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import TabPanel from '@/components/ui-component/TabPanel';
import FlashMessage from '@/utils/flash-messages/messages';
import LanguageTabs from '@/components/ui-component/LanguageTabs';
import type { bagUpdate } from '@/pages/admin/config/bags/[id]/update';

import BagInfo from './BagInfo';

type LanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
    description: string | undefined;
  };
};

type CheckboxData = {
  id: string;
  label: string;
};

type BagFormProps = {
  bag?: bagUpdate;
  mode: 'create' | 'update';
} & WithSnackbarProps &
  WithLanguageProps;

const BagForm = ({ bag, mode, getLanguageId, toggleToast }: BagFormProps) => {
  const languageId = getLanguageId();

  const { data: languageData } = api.language.getAll.useQuery();
  const createMutation = api.bag.create.useMutation();
  const updateMutation = api.bag.update.useMutation();

  const router = useRouter();
  const t = useTranslations('AdminConfig.Sacks.createSacks');
  const [loading, setLoading] = useState(false);
  const [openFlash, setOpenFlash] = useState(false);
  const [value, setValue] = useState(0);

  const [permissions, setPermissions] = useState({
    BlockVotes: bag?.blockVotes || false,
    BlockComments: bag?.blockComments || false,
    BlockEdit: bag?.blockEdit || false,
    HideIdeasInSearch: bag?.hideIdeasInSearchSimilar || false,
    visible: bag?.ideavisible || false
  });

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>(
    bag?.bagInfo.map((info) => ({
      languageId: info.languageId,
      info: { name: info.name ?? '', description: info.description ?? '' }
    })) || []
  );

  const [languageIds, setLanguageIds] = useState<string[]>(mode === 'update' ? [...bag!.bagInfo.map((b)=> b.languageId)] : [languageId]);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
  }, [languageId]);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  function manageLanguageInputs({ langId, name, description }: { langId: string; name?: string; description?: string }) {
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      setLanguageInputs([...languageInputs, { languageId: langId, info: { name, description } }]);
    } else {
      const updatedInputs = [...languageInputs];
      updatedInputs[langInputIndex] = {
        languageId: langId,
        info: {
            name: name ?? languageInputs[langInputIndex]?.info.name,
            description: description ?? languageInputs[langInputIndex]?.info.description
          }
      };
      setLanguageInputs(updatedInputs);
    }
  }

  const handleSave = async () => {
    setLoading(true);
  
    if (languageInputs.length === 0 || languageInputs.some((input) => !input.info.name || !input.info.description)) {
      setOpenFlash(true);
      setLoading(false);
      return;
    }
  
    try {
      if (mode === 'create') {
        await createMutation.mutateAsync({
            bagInfo: languageInputs,
            blockComments: permissions.BlockComments,
            blockEdit: permissions.BlockEdit,
            blockVotes: permissions.BlockVotes,
            hideIdeasInSearchSimilar: permissions.HideIdeasInSearch,
            ideavisible: permissions.visible
        });
      } else if (mode === 'update') {
        await updateMutation.mutateAsync({
            id: bag!.id,
            bagInfo: languageInputs,
            blockComments: permissions.BlockComments,
            blockEdit: permissions.BlockEdit,
            blockVotes: permissions.BlockVotes,
            hideIdeasInSearchSimilar: permissions.HideIdeasInSearch,
            ideavisible: permissions.visible
        });
      }
  
      router.back();
    } catch (err: unknown) {
      if (err instanceof Error) {
        console.error(err.message);
        toggleToast(err.message);
      } else {
        console.error('Unknown error occurred');
        toggleToast('An unknown error occurred');
      }
    } finally {
      setLoading(false);
    }
  };
  
  const removeLanguage = (id: string) => {
    setLanguageIds((prev) => prev.filter((x) => x !== id));
    setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
  };

  const handleCheckboxChange = (id: string, checked: boolean) => {
    setPermissions((prev) => ({ ...prev, [id]: checked }));
  };

  const checkboxData: CheckboxData[] = [
    { id: 'visible', label: 'Visible' },
    { id: 'BlockVotes', label: t('BlockVotes') },
    { id: 'BlockComments', label: t('BlockComments') },
    { id: 'BlockEdit', label: t('BlockEdition') },
    { id: 'HideIdeasInSearch', label: t('HideIdeasInSimilar') }
  ];

  return (
    <>
      {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
      <div className="w-full bg-white px-5 py-10 shadow shadow-gray-400">
        <ArticleWithTitle title={t(mode === 'create' ? 'newBag' : 'update')} />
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
              <BagInfo
                language={lang}
                manageValues={manageLanguageInputs}
                languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
              />
            </TabPanel>
          ))}
        <div className="my-9">
          <h4 className="my-4 font-bold">{t('Permissions')}</h4>
          <FormGroup>
            {checkboxData.map((checkbox) => (
              <FormControlLabel
                key={checkbox.id}
                control={
                  <Checkbox
                    checked={permissions[checkbox.id as keyof typeof permissions]}
                    onChange={(e) => handleCheckboxChange(checkbox.id, e.target.checked)}
                    name={checkbox.id}
                  />
                }
                label={checkbox.label}
              />
            ))}
          </FormGroup>
        </div>
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button onClick={handleSave} className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:bg-blue-900">
            {t(mode === 'create' ? 'Create' : 'update')}
          </Button>
          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('cancel')}
          </Button>
        </div>
        {loading && (
          <div className="fixed left-0 top-0 z-50 flex h-full w-full items-center justify-center bg-black bg-opacity-25">
            <CircularProgress className="text-secondary" />
          </div>
        )}
      </div>
    </>
  );
};

export default withSnackbar(withLanguage(BagForm));
