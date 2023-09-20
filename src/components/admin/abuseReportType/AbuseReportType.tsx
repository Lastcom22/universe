import { useEffect, useMemo, useState } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { useTranslations } from 'next-intl';
import { Button, TextField } from '@mui/material';
import { api } from '@/utils/api';
import { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useRouter } from 'next/router';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import ClearIcon from '@mui/icons-material/Clear';
import { InputLabel, Tab, Tabs, IconButton, Menu, MenuItem } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import AbuseInfo from './infoToLanguage';

type LanguageInputInfo = {
  languageId: string;
  info: {
    title: string | undefined;
    description: string | undefined;
  };
};

const CreateAbuseType = ({ toggleToast, getLanguageId }: WithSnackbarProps & WithLanguageProps) => {
  const languageId = getLanguageId();

  const { data: languageData } = api.language.getAll.useQuery();

  const router = useRouter();
  const t = useTranslations('AdminConfig.AbuseReportTypes.CreateReportType');
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [value, setValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const [languageInputs, setLanguageInputs] = useState<LanguageInputInfo[]>([]);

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

  function manageLanguageInputs({ langId, title, description }: { langId: string; title?: string; description?: string }) {
    const langInputIndex = languageInputs.findIndex((lang) => lang.languageId === langId);

    if (langInputIndex === -1) {
      const input = [...languageInputs, { languageId: langId, info: { title: title, description: description } }];
      setLanguageInputs(input);
    } else {
      const newLangInput = {
        languageId: langId,
        info: {
          title: title !== undefined ? title : languageInputs[langInputIndex]?.info.title,
          description: description !== undefined ? description : languageInputs[langInputIndex]?.info.description
        }
      };

      const input = [...languageInputs];
      input[langInputIndex] = newLangInput;
      setLanguageInputs(input);
    }
  }

  const removeLanguage = (id: string) => {
    setLanguageIds((prev) => prev.filter((x) => x !== id));
    setLanguageInputs((prev)=> prev.filter((x)=> x.languageId !== id))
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

  console.log(languageInputs);

  const saveFn = api.cities.create.useMutation();

  const doSave = () => {
    setLatitude('f');
    setLongitude('i');
    saveFn
      .mutateAsync({
        name,
        country,
        latitude,
        longitude
      })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        toggleToast(t('create_city_error'));
        console.error(err);
      });
  };

  const ITEM_HEIGHT = 48;
  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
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
                        <IconButton onClick={() => removeLanguage(lang.id)}>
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
                <AbuseInfo language={lang} manageValues={manageLanguageInputs} languageInfo={languageInputs.find((x)=> x.languageId === lang.id)}  />
              </TabPanel>
            );
          })}
        <TextField
          id="outlined-basic"
          value={name}
          label={t('TypeName')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setName(ev.target.value)}
        />
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button
            disabled={!name || !country || !latitude || !longitude}
            onClick={doSave}
            className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:text-blue-500"
          >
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

export default withSnackbar(withLanguage(CreateAbuseType));
