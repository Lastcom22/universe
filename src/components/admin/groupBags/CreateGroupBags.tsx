/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useEffect, useMemo, useState } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { useTranslations } from 'next-intl';
import { Button, Checkbox, FormControlLabel, FormGroup, TextField } from '@mui/material';
import { api } from '@/utils/api';
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useRouter } from 'next/router';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import ClearIcon from '@mui/icons-material/Clear';
import { InputLabel, Tab, Tabs, IconButton, Menu, MenuItem } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TabPanel, { a11yProps } from '@/components/ui-component/TabPanel';
import GroupBagsInfo from './infoToLanguage';

type LanguageInputInfo = {
  languageId: string;
  info: {
    title: string | undefined;
  };
};
interface Contest {
  name: string;
}

const CreateGroupBags = ({ toggleToast, getLanguageId }: WithSnackbarProps & WithLanguageProps) => {
  const languageId = getLanguageId();

  const { data: languageData } = api.language.getAll.useQuery();
  const { data: contestData } = api.contest.getAll.useQuery();

  const router = useRouter();
  const t = useTranslations('AdminConfig.groupOfBags.create');
  const [minSelect, setMinSelect] = useState<number>(0);
  const [maxSelect, setMaxSelect] = useState<number>(0);
  const [position, setPosition] = useState<number>(0);
  const [outOfContest, setOutOfContest] = useState<boolean>(false)
  const [value, setValue] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const [contestNames, setContestNames] = useState<Contest[]>([]);
  const [problemNames, setNameProblem] = useState<Contest[]>([]);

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

  const ContestOptions = useMemo(() => {
    return (
      contestData?.reduce((acc, elem) => {
        const contestInfo = elem.contestInfo.find((x) => x.languageId === languageIds[0]);
        const title = contestInfo?.title ?? elem.contestInfo[0]?.title ?? 'Sin título';

        const newOption: SelectInput = { value: elem.id, text: title };
        return [...acc, newOption];
      }, [] as SelectInput[]) ?? []
    );
  }, [contestData, languageIds]);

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

  const removeLanguage = (id: string) => {
    setLanguageIds((prev) => prev.filter((x) => x !== id));
    setLanguageInputs((prev) => prev.filter((x) => x.languageId !== id));
  };

  const handleClickMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const OnClickNewValueMenu = (val: string) => {
    setLanguageIds((prev) => [...prev, val]);
    setAnchorEl(null);
  };


  const handleAddContest = () => {
    setContestNames([...contestNames, { name: '' }]);
  };

  const handleRemoveContest = (index: number) => {
    const newContestNames = [...contestNames];
    newContestNames.splice(index, 1);
    setContestNames(newContestNames);
  };

  const handleNameChangeContest = (index: number, newName: string) => {
    const newContestNames = [...contestNames];
    newContestNames[index]!.name = newName;
    setContestNames(newContestNames);
  };
  //Problem
  const handleAddProblem = () => {
    setNameProblem([...problemNames, { name: '' }]);
  };

  const handleRemoveProblem = (index: number) => {
    const newProblemNames = [...problemNames];
    newProblemNames.splice(index, 1);
    setNameProblem(newProblemNames);
  };

  const handleNameChangeProblem = (index: number, newName: string) => {
    const newProblemNames = [...problemNames];
    newProblemNames[index]!.name = newName;
    setNameProblem(newProblemNames);
  };

  console.log({languageInputs, minSelect, maxSelect, contestNames, problemNames, outOfContest, position})

  const ITEM_HEIGHT = 48;
  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <ArticleWithTitle title={t('newGroupBag')} />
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
            <IconButton onClick={handleClickMenu}>
              <AddIcon />
            </IconButton>
          )}
          <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={handleCloseMenu}
            PaperProps={{
              style: {
                maxHeight: ITEM_HEIGHT * 4.5,
                width: '20ch'
              }
            }}
          >
            {languageOptions.map((lang) => (
              <MenuItem key={lang.value} onClick={() => OnClickNewValueMenu(lang.value)}>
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
                <GroupBagsInfo
                  language={lang}
                  manageValues={manageLanguageInputs}
                  languageInfo={languageInputs.find((x) => x.languageId === lang.id)}
                />
              </TabPanel>
            );
          })}

        <div className='mb-4'>
          <h5 className="mb-2">{t("disProblem")}</h5>
          <div className="border border-[1px] p-3">
            {problemNames.map((contest, index) => (
              <div key={index} className="my-2">
                <SelectWithTitle
                  title={t('selectProblem')}
                  required={false}
                  onChange={(val) => {
                    handleNameChangeProblem(index, val);
                  }}
                  className="rounded-md border-2 px-4 focus:outline-none "
                  id="Problem-select"
                  options={ContestOptions}
                  containerClassName="border-b"
                />
                <Button className="mb-9 border border-solid border-red-500 text-red-500" onClick={() => handleRemoveProblem(index)}>
                  {t('delete')}
                </Button>
              </div>
            ))}
            <h6 className="text-blue-500 underline hover:cursor-pointer" onClick={handleAddProblem}>
                {t('adProblem')}
            </h6>
          </div>
          <FormGroup>
          <FormControlLabel  control={<Checkbox onChange={(e)=> setOutOfContest(e.target.checked)} />} label={t('availableOutOfContest')}/>
          </FormGroup>
        </div>
        <div className='mt-9'>
        <h5 className="mb-2">{t("AvailableInContests")}</h5>
          <div className="border border-[1px] p-3">
            {contestNames.map((contest, index) => (
              <div key={index} className="mt-2">
                <SelectWithTitle
                  title={t('selectContest')}
                  required={false}
                  onChange={(val) => {
                    handleNameChangeContest(index, val);
                  }}
                  className="rounded-md border-2 px-4 focus:outline-none "
                  id="contest-select"
                  options={ContestOptions}
                  containerClassName="border-b"
                />
                <Button className="mb-9 border border-solid border-red-500 text-red-500" onClick={() => handleRemoveContest(index)}>
                  {t('delete')}
                </Button>
              </div>
            ))}
            <h6 className="text-blue-500 underline hover:cursor-pointer" onClick={handleAddContest}>
            {t('addContest')}
            </h6>
          </div>
        </div>
        <div>
        <TextField
          id="outlined-basic"
          type="number"
          label={t('MinimumNumberOfSelections')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setMinSelect(parseInt(ev.target.value))}
        />      
        </div>
        <div>
        <TextField
          id="outlined-basic"
          type="number"
          label={t('MaximumNumberOfSelections')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setMaxSelect(parseInt(ev.target.value))}
        />      
        </div>
        <div>
        <TextField
          id="outlined-basic"
          value={position}
          type="number"
          label={t('position')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setPosition(parseInt(ev.target.value))}
        />      
        </div>
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button
            disabled={!languageInputs[0]?.info.title}
            onClick={()=> toggleToast('click')}
            className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:bg-blue-900"
          >
            {t('save')}
          </Button>

          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('cancel')}
          </Button>
        </div>
      </div>
    </>
  );
};

export default withSnackbar(withLanguage(CreateGroupBags));
