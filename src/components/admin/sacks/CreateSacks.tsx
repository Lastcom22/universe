import { useEffect, useMemo, useState } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { useTranslations } from 'next-intl';
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  FormControlLabel,
  TableRow,
  Paper,
  RadioGroup,
  Radio,
  FormGroup,
  Checkbox
} from '@mui/material';
import { api } from '@/utils/api';
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useRouter } from 'next/router';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import ClearIcon from '@mui/icons-material/Clear';
import { InputLabel, Tab, Tabs, IconButton, Menu, MenuItem } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import SacksInfo from './infoToLanguage';
import DoneIcon from '@mui/icons-material/Done';
import CloseIcon from '@mui/icons-material/Close';

type LanguageInputInfo = {
  languageId: string;
  info: {
    title: string | undefined;
    description: string | undefined;
  };
};
type CheckboxData = {
  id: string;
  label: string;
};

const CreateSacks = ({ toggleToast, getLanguageId }: WithSnackbarProps & WithLanguageProps) => {
  const languageId = getLanguageId();

  const { data: languageData } = api.language.getAll.useQuery();

  const router = useRouter();
  const t = useTranslations('AdminConfig.Sacks.createSacks');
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
    setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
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

  const [checkboxes, setCheckboxes] = useState<Record<string, boolean>>({
    'BlockVotes': false,
    'BlockComments': false,
    'BlockEdit': false,
    'HideIdeasEarrings': false,
    'HideIdeasInSearch': false
  });

  console.log(checkboxes)

  const handleCheckboxChange = (id: string, checked: boolean) => {
    setCheckboxes({
      ...checkboxes,
      [id]: checked
    });
  };

  const checkboxData: CheckboxData[] = [
    { id: 'BlockVotes', label: t('BlockVotes') },
    { id: 'BlockComments', label: t('BlockComments') },
    { id: 'BlockEdit', label: t('BlockEdition') },
    { id:  'HideIdeasEarrings', label: t('HidePending') },
    { id:'HideIdeasInSearch', label: t('HideIdeasInSimilar') }
  ];

  const ITEM_HEIGHT = 48;
  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <ArticleWithTitle title={t('newBag')} />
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
                <SacksInfo
                  language={lang}
                  manageValues={manageLanguageInputs}
                  languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
                />
              </TabPanel>
            );
          })}
        <div>
          <h4>{t('Visibilidad')}</h4>
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 650 }} aria-label="simple table">
              <TableHead>
                <TableRow>
                  <TableCell component="th" className="w-full" sx={{ width: '40px' }}></TableCell>
                  <RadioGroup row onChange={(ev) => console.log(ev.target.defaultValue)}>
                    <TableCell align="right" className="flex justify-items-end">
                      <FormControlLabel className="mx-9" value="male5" control={<Radio />} label={t('Armored')} />
                      <FormControlLabel className="mx-9" value="male4" control={<Radio />} label={t('Invisible')} />
                      <FormControlLabel className="mx-9" value="male" control={<Radio />} label={t('Opaque')} />
                      <FormControlLabel className="mx-8" value="male3" control={<Radio />} label={t('Transparent')} />
                    </TableCell>
                  </RadioGroup>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell align="left">{t('visibleToUsers')}</TableCell>
                  <TableCell align="center">
                    <DoneIcon className="mx-16" /> <DoneIcon className="mx-16" /> <CloseIcon className="mx-16" />{' '}
                    <CloseIcon className="mx-16" />
                  </TableCell>
                </TableRow>
                <TableRow sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell align="left">{t('listOfExploration')}</TableCell>
                  <TableCell align="center">
                    <DoneIcon className="mx-16" /> <CloseIcon className="mx-16" /> <DoneIcon className="mx-16" />{' '}
                    <CloseIcon className="mx-16" />
                  </TableCell>
                </TableRow>
                <TableRow sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell align="left">{t('advancedExploration')}</TableCell>
                  <TableCell align="center">
                    <DoneIcon className="mx-16" /> <DoneIcon className="mx-16" /> <DoneIcon className="mx-16" />{' '}
                    <CloseIcon className="mx-16" />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </div>
        <div className="my-9">
          <h4>{t('Permissions')}</h4>
          <FormGroup onChange={(ev) => console.log(ev)}>
            {checkboxData.map((checkbox) => (
              <FormControlLabel
                key={checkbox.id}
                control={
                  <Checkbox
                    checked={checkboxes[checkbox.id]}
                    onChange={(e) => handleCheckboxChange(checkbox.id, e.target.checked)}
                    name={checkbox.id.toString()}
                  />
                }
                label={checkbox.label}
              />
            ))}
          </FormGroup>
        </div>

        <div>
          <SelectWithTitle
            title={t('BagGroup')}
            required={false}
            onChange={(val) => {
              console.log(val);
            }}
            className="rounded-md border-2 px-4 focus:outline-none "
            id="language-select"
            options={languageOptions}
            containerClassName="border-b"
          />
        </div>

        <div className="flex w-full flex-row gap-2 pt-10">
          <Button
            disabled={!name || !country || !latitude || !longitude}
            onClick={doSave}
            className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:text-blue-500"
          >
            {t('Create')}
          </Button>

          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('Delete')}
          </Button>
        </div>
      </div>
    </>
  );
};

export default withSnackbar(withLanguage(CreateSacks));
