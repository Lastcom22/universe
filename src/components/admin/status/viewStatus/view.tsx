import { Paper, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs } from '@mui/material';
import { useTranslations } from 'next-intl';
import TabPanel from '@/components/ui-component/TabPanel';
import { useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { type statusAndGroup } from '@/pages/admin/status/[id]/edit';
import Image from 'next/image';
import ViewNotifications from './viewNotifications';
import { type EdgeConfig } from '@/types/edge_config';

const ViewStatus = ({ status, settings }: { status: statusAndGroup; settings: EdgeConfig }) => {
  const t = useTranslations('AdminStatus');

  //settings
  const contributionsActive = settings.abstract.allow_construct_on_ideas === 'true';

  const [tab, setTab] = useState(0);

  return (
    <div className="h-full min-h-fit w-full rounded bg-white p-5">
      <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
        <Tab label={t('details')} />
        <Tab label={t('notification')} />
      </Tabs>
      <TabPanel value={tab} index={0}>
        <TableContainer component={Paper}>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell colSpan={3}>{t('detailsStatus')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell align="left">ID</TableCell>
                <TableCell align="left">{status.id}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('name')}</TableCell>
                <TableCell align="left">{status.name}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('order')}</TableCell>
                <TableCell align="left">{status.order}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('CycleGroup')}</TableCell>
                <TableCell align="left">{status.LifeCycleGroup.name}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('comment')}</TableCell>
                <TableCell align="left">{status.comment ? <CheckIcon /> : <CloseIcon />}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('edit')}</TableCell>
                <TableCell align="left">{status.edit ? <CheckIcon /> : <CloseIcon />}</TableCell>
              </TableRow>
              {contributionsActive && (
                <TableRow>
                  <TableCell align="left">{t('contribute')}</TableCell>
                  <TableCell align="left">{status.contribute ? <CheckIcon /> : <CloseIcon />}</TableCell>
                </TableRow>
              )}
              <TableRow>
                <TableCell align="left">{t('vote')}</TableCell>
                <TableCell align="left">{status.vote ? <CheckIcon /> : <CloseIcon />}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('image')}</TableCell>
                <TableCell align="left">
                  {status.image && <Image src={status.image ?? ''} width={50} height={30} alt="Imagen de la page"></Image>}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>
      <TabPanel value={tab} index={1}>
        <ViewNotifications id={status.id} />
      </TabPanel>
    </div>
  );
};

export default ViewStatus;
