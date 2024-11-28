import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import TabPanel from '@/components/ui-component/TabPanel';
import { api } from '@/utils/api';
import { InputLabel, Button, CircularProgress } from '@mui/material';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import type { SelectInput } from '@/components/ui-component/SelectWithTitle';
import type { categoryRepositoryTranslation } from '@/pages/admin/cms/edit/[id]/categories/[idCategory]/update';
import CategoryInfo from '../infoCategory';
import FlashMessage from '@/utils/flash-messages/messages';
import LanguageTabs from '@/components/ui-component/LanguageTabs';

type LanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
  };
};

const UpdateCategory = ({
  IdCategory,
  category,
  getLanguageId
}: { IdCategory: string; category: categoryRepositoryTranslation } & WithLanguageProps) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');
  
  const [loading, setLoading] = useState(false);
  const [openFlash, setOpenFlash] = useState(false);

  const [value, setValue] = useState(0);

  const router = useRouter();

  const Update = api.pages.UpdateCategory.useMutation();

  const languageId = getLanguageId();

  const { data: languageData } = api.language.getAll.useQuery();

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>(
    category.translations?.map((info) => {
      return {
        languageId: info.langId,
        info: { name: info.title ?? '' }
      };
    }) ?? ([] as LanguageInputInfo[])
  );

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const [languageIds, setLanguageIds] = useState<string[]>([languageId]);

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
  }, [languageId]);

  function manageLanguageInputs({ langId, name }: { langId: string; name?: string }) {
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      const input = [...languageInputs, { languageId: langId, info: { name: name } }];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langId,
        info: {
          name: name !== undefined ? name : languageInputs[langInputIndex]?.info.name
        }
      };

      const input = [...languageInputs];
      input[langInputIndex] = newLangInput;
      setLanguageInputs(input);
    }
  }

  const removeLanguage = (id: string) => {
    setValue(value - 1);
    setLanguageIds((prev) => prev.filter((x) => x !== id));
    setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
  };

  const doCreate = () => {
    if (languageInputs.length === 0 || languageInputs.some((input) => !input?.info.name)) {
      setOpenFlash(true);
      return;
    }
    setLoading(true);
    Update.mutateAsync({
      CategoryId: IdCategory,
      translations: languageInputs
    })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        console.error(err);
      });
  };

  return (
    <>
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
          .map((lang, i) => {
            return (
              <TabPanel value={value} index={i} key={lang.abbreviation} className="mb-5">
                <InputLabel>{lang.name}</InputLabel>
                <CategoryInfo
                  language={lang}
                  manageValues={manageLanguageInputs}
                  languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
                />
              </TabPanel>
            );
          })}
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button
            disabled={!languageInputs[0]?.info.name}
            onClick={doCreate}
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
    </>
  );
};

export default withLanguage(UpdateCategory);
