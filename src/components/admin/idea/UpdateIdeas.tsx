import Button from '@/components/ui-component/Button';
import { api } from '@/utils/api';
import { Tab, Tabs, Chip } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { AttachmentIdea, Category, IdeaToLanguage, Language, LifeCycle, User } from '@prisma/client';
import TabPanel from '@/components/ui-component/TabPanel';
import type { FullIdea } from '@/components/ui-component/Admin/ExpertArea/RevisionModal';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import parse from 'html-react-parser';
import { useRouter } from 'next/router';
import TextEntry from '@/components/ui-component/Admin/TextEntry';
import SelectEntry from '@/components/ui-component/Admin/SelectEntry';
import CheckboxEntry from '@/components/ui-component/Admin/CheckboxEntry';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import { DataGridPremium, type GridColDef } from '@mui/x-data-grid-premium';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import useUserLanguage from '@/hooks/useUserLanguage';



const AdminViewIdea = ({
    idea,
    languages,
    categories,
    status,
    sendNotifications
  }: {
    idea: FullIdea & { category: Category; createdBy: User };
    languages: Language[];
    categories: Category[];
    status: LifeCycle[];
  } & WithNotificationProps ) => {
    const router = useRouter();
    const t = useTranslations('AdminIdeas');
    const [isUpdating, setIsUpdating] = useState( router.query.hasOwnProperty('edit'));
    const translate = useLocalizeOrDefault();
    const [tab, setTab] = useState(0);
    const localeText = LangDataGrid();
    const langUser = useUserLanguage();

    const [loading, setLoading] = useState(false);

    const [data, setData] = useState(
      languages.reduce((acc, lang) => {
        const ideaInfo = idea.ideaInfo.find((info) => info.languageId === lang.id) ?? { title: '', id: '' };
        return { ...acc, [lang.abbreviation]: { ...ideaInfo, langId: lang.id, infoId: ideaInfo.id } };
      }, {} as { [key: string]: { title: string; infoId?: string; langId: string } })
    );
    const [category, setCategory] = useState(idea.categoryId);
    const [state, setState] = useState(idea.statusId);
    const [featured, setFeatured] = useState(idea.featured);

    const update = api.ideas.update.useMutation();

    function bytesToMegabytes(bytes: number) {
      const megabytes = bytes / (1024 * 1024);
      return megabytes.toFixed(2) + " MB";
    }

    const columns: GridColDef<AttachmentIdea>[] = [
      { field: 'id', headerName: 'ID', headerClassName: 'text-blue-500', width: 200, filterable: false, pinnable: true },
      {
        field: 'name',
        headerName: t('name'),
        headerClassName: 'text-blue-500',
        width: 400,
      },
      {
        field: 'size',
        headerName: t('size'),
        headerClassName: 'text-blue-500',
        width: 90,
        renderCell(params) {
          const fileSizeInMB = bytesToMegabytes(parseInt(params.row.size));
          return fileSizeInMB;
        }
      },
      {
        field: 'type',
        headerName: t('type'),
        headerClassName: 'text-blue-500',
        width: 100,
  
        renderCell(params) {
          return <Chip className="mr-2" label={params.row.type} />
        }
      },
  
      {
        field: 'createdAt',
        headerName: t('createdAt'),
        headerClassName: 'text-blue-500',
        type: 'Date',
        width: 150,
        valueGetter(params) {
          return DateTimeFormat(new Date(params.value as unknown as number), langUser[1]);
        }
      },
      {
        field: 'updatedAt',
        headerName: t('updatedAt'),
        headerClassName: 'text-blue-500',
        type: 'Date',
        width: 150,
        valueGetter(params) {
          return DateTimeFormat(new Date(params.value as unknown as number), langUser[1]);
        }
      }
    ];

    const save = () => {
      setLoading(true);
      update
        .mutateAsync({
          id: idea.id,
          statusId: state,
          categoryId: category,
          featured,
          info: Object.values(data),
          createdById: idea.createdById
        })
        .then((val)=> {
          sendNotifications();
          return val;
        })
        .then(() => {
          router.reload();
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          setIsUpdating(false);
          setLoading(false);
        });
    };

    const translated = translate<IdeaToLanguage & { language: Language }>(idea);

    return (
      <>
        <div className="flex w-full justify-end gap-2">
          {!isUpdating ? (
            <Button
              label={t('edit')}
              disabled={loading}
              onClick={() => {
                setIsUpdating(true);
              }}
            />
          ) : (
            <Button label={t('save')} onClick={save} />
          )}
        </div>
        <div className="w-full rounded">
          <Tabs value={tab} onChange={(_, val) => setTab(val as number)}>
            <Tab label={t('details')} />
            <Tab label={t('content')} />
            <Tab label={t('attachment')} />
          </Tabs>
          <TabPanel value={tab} index={0}>
            <div className="flex flex-col gap-2">
              <TextEntry namespace={'AdminIdeas'} label={'id'} value={idea.id} />
              <hr className=" " />
              {Object.keys(data).map((lang) => {
                if(!data[lang]){
                  return
                }
                const item = data[lang];
                return (
                  <div key={lang}>
                    <h3>{lang}</h3>
                    <TextEntry namespace={'AdminIdeas'}
                      label={'title'}
                      value={item?.title ?? ''}
                      editing={isUpdating}
                      setData={(val) => setData((prev) => ({ ...prev, [lang]: { ...(prev[lang] ?? {langId: ''}), title: val ?? '' } }))}
                    />

                    <hr className=" " />
                  </div>
                );
              })}
              <TextEntry namespace={'AdminIdeas'} label={'createdBy'} value={idea.createdBy.name} className={'mt-2'} />
              <hr className=" " />
              <SelectEntry
                namespace='AdminIdeas'
                label={'state'}
                options={status.map((c) => ({ label: c.name, id: c.id }))}
                value={state}
                setData={(val) => setState(val)}
                editing={isUpdating}
              />
              <hr className=" " />
              <CheckboxEntry namespace={'AdminIdeas'} label={'feature'} value={featured} editing={isUpdating} setData={(val) => setFeatured(val)} />
              <hr className=" " />
              <SelectEntry
                namespace='AdminIdeas'
                label={'category'}
                options={categories.map((c) => ({ label: c.name, id: c.id }))}
                value={category}
                setData={(val) => setCategory(val)}
                editing={isUpdating}
              />
              <hr className="AdminIdeas" />
               <TextEntry namespace={'AdminIdeas'} label={'type'} value={t(idea.type)} className={'mt-2'} />
              <hr className=" " />
              <hr className="AdminIdeas" />
               <TextEntry namespace={'AdminIdeas'} label={'voted'} value={idea.totalVotes} className={'mt-2'} />
              <hr className=" " />
              <hr className="AdminIdeas" />
               <TextEntry namespace={'AdminIdeas'} label={'comments'} value={idea.totalComments} className={'mt-2'} />
              <hr className=" " />
              <hr className="AdminIdeas" />
              <TextEntry namespace={'AdminIdeas'} label={'createdAt'} value={DateTimeFormat(new Date(idea.createdAt as unknown as number), langUser[1])} />
              <hr className=" " />
              <TextEntry namespace={'AdminIdeas'} label={'updatedAt'} value={DateTimeFormat(new Date(idea.updatedAt as unknown as number), langUser[1])} />
            </div>
          </TabPanel>
          <TabPanel value={tab} index={1}>
            {parse(translated.description)}
          </TabPanel>
          <TabPanel value={tab} index={2}>
          {idea?.attachments && (
            <div className="h-full min-h-fit w-full bg-white " style={{ height: 500 }}>
              <DataGridPremium
                rows={idea?.attachments}
                columns={columns}
                pagination
                localeText={localeText}
                checkboxSelection
                rowCount={idea?.attachments.length ?? 0}
                columnVisibilityModel={{
                  state: false
                }}
                componentsProps={{
                  filterPanel: { sx: { maxWidth: "90vw" } }
                }}
                components={{ Toolbar: Toolbar }}
              />
            </div>
          )}

          </TabPanel>
        </div>
      </>
    );
  };

  export default withNotification(AdminViewIdea);