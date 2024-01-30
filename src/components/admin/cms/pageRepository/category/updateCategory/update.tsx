import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import { api } from '@/utils/api';
import AddIcon from '@mui/icons-material/Add';
import { InputLabel, Tab, Tabs, IconButton, Menu, MenuItem, Button, CircularProgress } from '@mui/material';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import ClearIcon from '@mui/icons-material/Clear';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { useEffect, useMemo, useState } from 'react';
import type { SelectInput } from '@/components/ui-component/SelectWithTitle';
import type { categoryRepositoryTranslation } from '@/pages/admin/cms/edit/[id]/categories/[idCategory]/update';
import CategoryInfo from '../infoCategory';
import FlashMessage from '@/utils/flash-messages/messages';

type LanguageInputInfo = {
  languageId: string;
  info: {
    name: string | undefined;
  };
};

const UpdateCategory = ({ IdCategory, category, getLanguageId }: { IdCategory: string, category: categoryRepositoryTranslation } & WithLanguageProps) => {
  const t = useTranslations('AdminCms.page_directoryAndCollection');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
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
          info: { name: info.title ?? ''}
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

  const handleClickMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const OnClickNewValue = (val: string) => {
    setLanguageIds((prev) => [...prev, val]);
    setAnchorEl(null);
  };

  const doCreate = () => {
    if (languageInputs.length === 0 || languageInputs.some(input => !input?.info.name)) {
      setOpenFlash(true);
      return;
    }
    setLoading(true)
    Update
      .mutateAsync({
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

  const ITEM_HEIGHT = 48;

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
      {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open severity="error" title={t('flashMessage.title')} />}
        <ArticleWithTitle title={t('titleCategory')} />
        <Tabs value={value} onChange={(e, newVal) => setValue(newVal as number)}>
          {languageData
            ?.filter((x) => languageIds.includes(x.id))
            .map((lang, i) => {
              return (
                <Tab
                  label={
                    <div>
                      <span>{lang.name}</span>
                      {lang.id !== languageId ? (
                        <IconButton onClick={() => removeLanguage(lang.id)} disabled={i !== value}>
                          <ClearIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      ) : null}
                    </div>
                  }
                  key={`${lang.abbreviation}-tab`}
                  {...a11yProps(i)}
                />
              );
            })}
          {languageOptions.length > 0 && (
            <IconButton onClick={handleClickMenu}>
              <AddIcon />
            </IconButton>
          )}
          <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={handleClose}
            PaperProps={{
              style: {
                maxHeight: ITEM_HEIGHT * 4.5,
                width: '20ch'
              }
            }}
          >
            {languageOptions.map((lang) => (
              <MenuItem key={lang.value} onClick={() => OnClickNewValue(lang.value)}>
                {lang.text}
              </MenuItem>
            ))}
          </Menu>
        </Tabs>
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
