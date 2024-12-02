/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';

import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import TabPanel from '@/components/ui-component/TabPanel';
import { api } from '@/utils/api';
import { InputLabel, Button, CircularProgress } from '@mui/material';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import type { SelectInput } from '@/components/ui-component/SelectWithTitle';
import type { categoryRepositoryTranslation } from '@/pages/admin/cms/create/pageRepository/[id]/categories/[idCategory]/update';
import FlashMessage from '@/utils/flash-messages/messages';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import LanguageTabs from '@/components/ui-component/LanguageTabs';
import CategoryRepositoryInfo, { type LanguageInputInfo } from './CategoryRepositoryInfo';

const CategoryRepositoryForm = ({
  pageId,
  mode,
  IdCategory,
  category,
  toggleToast,
  getLanguageId
}: {
  pageId?: string;
  mode: 'create' | 'edit';
  IdCategory?: string;
  category?: categoryRepositoryTranslation;
} & WithLanguageProps &
  WithSnackbarProps) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');
  const router = useRouter();
  const languageId = getLanguageId();

  const [loading, setLoading] = useState(false);
  const [openFlash, setOpenFlash] = useState(false);
  const [value, setValue] = useState(0);

  const [languageIds, setLanguageIds] = useState<string[]>([...(category?.translations?.map((x) => x.langId) || [languageId])]);

  const createCategory = api.pages.createCategory.useMutation();
  const updateCategory = api.pages.UpdateCategory.useMutation();

  const { data: languageData } = api.language.getAll.useQuery();

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>(
    category?.translations?.map((info) => ({
      languageId: info.langId,
      info: { name: info.title ?? '' }
    })) ?? []
  );

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  const manageLanguageInputs = ({ langId, name }: { langId: string; name?: string }) => {
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      setLanguageInputs((prev) => [...prev, { languageId: langId, info: { name } }]);
    } else {
      const newInputs = [...languageInputs];
      newInputs[langInputIndex] = {
        languageId: langId,
        info: { name: name ?? languageInputs[langInputIndex]?.info.name }
      };
      setLanguageInputs(newInputs);
    }
  };

  const removeLanguage = (id: string) => {
    setValue(value - 1);
    setLanguageIds((prev) => prev.filter((x) => x !== id));
    setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
  };

  const handleSubmit = async () => {
    if (languageInputs.length === 0 || languageInputs.some((input) => !input?.info.name)) {
      setOpenFlash(true);
      return;
    }
    setLoading(true);

    try {
      if (mode === 'create') {
        await createCategory.mutateAsync({
          pageId: pageId!,
          translations: languageInputs
        });
      } else if (mode === 'edit') {
        await updateCategory.mutateAsync({
          CategoryId: IdCategory!,
          translations: languageInputs
        });
      }
      toggleToast('Success!', 'success');
      router.back();
    } catch (err: unknown) {
      toggleToast(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
  }, [languageId]);

  return (
    <div className="w-full bg-white px-5 py-10 shadow shadow-gray-400">
      {openFlash && <FlashMessage onClose={() => setOpenFlash(false)} open message={t('flashMessage.title')} />}
      <ArticleWithTitle title={t('titleCategory')} />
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
            <CategoryRepositoryInfo
              language={lang}
              manageValues={manageLanguageInputs}
              languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
            />
          </TabPanel>
        ))}
      <div className="flex w-full flex-row gap-2 pt-10">
        <Button
          onClick={handleSubmit}
          className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:bg-blue-900"
        >
          {t('addCategory')}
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
  );
};

export default withSnackbar(withLanguage(CategoryRepositoryForm));
