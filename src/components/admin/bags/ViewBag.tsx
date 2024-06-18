import { Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import TabPanel from '@/components/ui-component/TabPanel';
import { Tab, Tabs } from '@mui/material';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import useUserLanguage from '@/hooks/useUserLanguage';
import type { bagView } from '@/pages/admin/config/bags/[id]/view';

const ViewBag = ({ bag, getLanguageId }: { bag: bagView } & WithLanguageProps) => {
  const t = useTranslations('AdminConfig.Sacks');
  const LanguageId = getLanguageId();
  const langUser = useUserLanguage();

  const [tab, setTab] = useState(0);

  const infoItem = bag.bagInfo.find((x) => x.languageId === LanguageId) ?? bag.bagInfo[0];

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
                  <TableCell align="left">{bag?.id ?? ''}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('fieldTranslations')}</TableCell>
                  <TableCell align="left">
                    {bag.bagInfo.map((l, i) => (
                      <Chip className="mr-2" key={i} label={l.language.name} />
                    ))}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('fieldName')}</TableCell>
                  <TableCell align="left">{infoItem?.name}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('description')}</TableCell>
                  <TableCell align="left">{infoItem?.description}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('comments')}</TableCell>
                  <TableCell align="left">{bag.blockComments ? <CloseIcon /> : <CheckIcon />}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('edit')}</TableCell>
                  <TableCell align="left">{bag.blockEdit ?  <CloseIcon /> : <CheckIcon />}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('votes')}</TableCell>
                  <TableCell align="left">{bag.blockVotes ? <CloseIcon /> : <CheckIcon />}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('visible')}</TableCell>
                  <TableCell align="left">{bag.ideavisible ? <CheckIcon /> : <CloseIcon />}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('searchSimilar')}</TableCell>
                  <TableCell align="left">{bag.hideIdeasInSearchSimilar ? <CloseIcon /> : <CheckIcon />}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('createArt')}</TableCell>
                  <TableCell align="left">{DateTimeFormat(new Date(bag.createdAt as unknown as string), langUser[1])}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('updateArt')}</TableCell>
                  <TableCell align="left">{DateTimeFormat(new Date(bag.updatedAt as unknown as string), langUser[1])}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </div>
    </>
  );
};

export default withLanguage(ViewBag);
