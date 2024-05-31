import { Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import TabPanel from '@/components/ui-component/TabPanel';
import { Tab, Tabs } from '@mui/material';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import parse from 'html-react-parser';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { api } from '@/utils/api';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import useUserLanguage from '@/hooks/useUserLanguage';

const ViewAbuseReportTypes = ({ id, getLanguageId }: { id: string } & WithLanguageProps) => {
  const { data, isLoading } = api.abuseReportType.getAbuseReportTypeById.useQuery(id);

  const t = useTranslations('AdminConfig.AbuseReportTypes.viewContent');
  const LanguageId = getLanguageId();
  const langUser = useUserLanguage();

  const [tab, setTab] = useState(0);

  if (isLoading) return <>....</>;

  const infoItem = data?.abuseReportTypeInfo.find((x) => x.languageId === LanguageId) ?? data?.abuseReportTypeInfo[0];

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
          <Tab label={t('details')} />
        </Tabs>
        <TabPanel value={tab} index={0} className="h-full">
          <TableContainer component={Paper} className="w-full p-4">
            <Table aria-label="simple table">
              <TableHead>
                <TableRow>
                   <TableCell colSpan={3}>{t('details')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell align="left">ID</TableCell>
                  <TableCell align="left">{data?.id ?? ''}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('Translations')}</TableCell>
                  <TableCell align="left">
                    {data?.abuseReportTypeInfo.map((l, i) => (
                      <Chip className="mr-2" key={i} label={l.language.name} />
                    ))}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('TypeName')}</TableCell>
                  <TableCell align="left">{data?.typeName ?? ''}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('title')}</TableCell>
                  <TableCell align="left" className='quill-content'>{parse(infoItem?.title ?? '')}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('createArt')}</TableCell>
                  <TableCell align="left">{DateTimeFormat(new Date(data?.createdAt as unknown as string), langUser[1])}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('updateArt')}</TableCell>
                  <TableCell align="left">{DateTimeFormat(new Date(data?.updatedAt as unknown as string), langUser[1])}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </div>
    </>
  );
};

export default withLanguage(ViewAbuseReportTypes);
