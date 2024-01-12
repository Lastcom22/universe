/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { useEffect, useMemo, useState } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { useTranslations } from 'next-intl';
import { Button } from '@mui/material';
import { api } from '@/utils/api';
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useRouter } from 'next/router';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import ClearIcon from '@mui/icons-material/Clear';
import { InputLabel, Tab, Tabs, IconButton, Menu, MenuItem } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import AbuseInfo from './infoToLanguage';
import FlashMessage from '@/utils/flash-messages/messages';
import { type dataAbuseReportType } from '@/pages/admin/config/abuseReportType/[id]/edit';

type LanguageInputInfo = {
  languageId: string;
  info: {
    title: string | undefined;
  };
};

const UpdateAbuseType = ({ data, toggleToast, getLanguageId }: { data: dataAbuseReportType } & WithSnackbarProps & WithLanguageProps) => {
  const languageId = getLanguageId();

  const createAbuseReportType = api.abuseReportType.create.useMutation();

  const { data: languageData } = api.language.getAll.useQuery();

  const router = useRouter();
  const t = useTranslations('AdminConfig.AbuseReportTypes.CreateReportType');
  const [typeName, setTypeName] = useState(data.typeName ?? '');
  const [value, setValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const [openFlash, setOpenFlash] = useState(false);

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>(
    data.abuseReportTypeInfo.map((info) => {
      return {
        languageId: info.languageId,
        info: { title: info.title ?? '' }
      };
    }) ?? ([] as LanguageInputInfo[])
  );

  const [languageIds, setLanguageIds] = useState<string[]>([languageId]);

  useEffect(() => {
    setLanguageIds((prev) => [...prev, languageId]);
  }, [languageId]);

  const languageOptions = useMemo(() => {
    return (
      languageData?.reduce((acc, elem) => {
        return [...acc, ...(languageIds.includes(elem.id) ? [] : [{ value: elem.id, text: elem.name }])];
      }, [] as SelectInput[]) ?? []
    );
  }, [languageData, languageIds]);

  function manageLanguageInputs({ langId, title }: { langId: string; title?: string }) {
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      const input = [...languageInputs, { languageId: langId, info: { title: title } }];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langId,
        info: {
          title: title !== undefined ? title : languageInputs[langInputIndex]?.info.title
        }
      };

      const input = [...languageInputs];
      input[langInputIndex] = newLangInput;
      setLanguageInputs(input);
    }
  }

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const OptionsNameType: SelectInput[] = [
    { text: 'ADVERTISING', value: 'ADVERTISING' },
    { text: 'COPYRIGHTED MATERIAL', value: 'COPYRIGHTED MATERIAL' },
    { text: 'FAKE', value: 'FAKE' },
    { text: 'INAPPROPRIATE CONTENT', value: 'INAPPROPRIATE CONTENT' },
    { text: 'OFFENSIVE CONTENT', value: 'OFFENSIVE CONTENT' }
  ];

  const doSave = () => {
    if (languageInputs.length === 0 || languageInputs.some((input) => !input?.info.title) || !typeName) {
      setOpenFlash(true);
      return;
    }

    createAbuseReportType
      .mutateAsync({
        abuseReportTypeInfo: languageInputs,
        typeName: typeName
      })
      .then(() => router.back())
      .catch((err) => toggleToast(err));
  };

  const removeLanguage = (id: string) => {
    setLanguageIds((prev) => prev.filter((x) => x !== id));
    setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
    setValue(value - 1);
  };

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const OnClickNewValue = (val: string) => {
    setLanguageIds((prev) => [...prev, val]);
    setAnchorEl(null);
  };

  const ITEM_HEIGHT = 48;
  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        {openFlash && <FlashMessage setOpenFlash={setOpenFlash} open severity="error" title={t('flashMessage.title')} />}
        <ArticleWithTitle title={t('AddAbuseReportType')} />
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
            <IconButton onClick={handleClick}>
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
                <AbuseInfo
                  language={lang}
                  manageValues={manageLanguageInputs}
                  languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
                />
              </TabPanel>
            );
          })}

        <SelectWithTitle
          title={t('TypeName')}
          required={true}
          value={typeName}
          onChange={(val) => {
            setTypeName(val);
          }}
          className="rounded-md border-2 px-4 focus:outline-none "
          id="contest-select"
          options={OptionsNameType}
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
    </>
  );
};

export default withSnackbar(withLanguage(UpdateAbuseType));
