import { Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import TabPanel from '@/components/ui-component/TabPanel';
import { Tab, Tabs } from '@mui/material';
import { useTranslations } from 'next-intl';
import React, { useState } from 'react';
import parse from 'html-react-parser';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { api } from '@/utils/api';
import Image from 'next/image';
import Link from 'next/link';

const CarrouselItemView = ({ id, getLanguageId }: { id: string } & WithLanguageProps) => {
  const { data, isLoading } = api.carrousel.getById.useQuery({ id });

  const t = useTranslations('AdminConfig');
  const LanguageId = getLanguageId();
  const [tab, setTab] = useState(0);

  if (isLoading) return <>....</>;

  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  const infoItem = data?.translations.find((x) => x.langId === LanguageId) ?? data?.translations[0];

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
                  {data?.type === 'VIDEO' ? (
                    <TableCell colSpan={3}>{t('ContentDetailsVideo')}</TableCell>
                  ) : (
                    <TableCell colSpan={3}>{t('ContentDetailsSlide')}</TableCell>
                  )}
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
                    {data?.translations.map((l, i) => (
                      <Chip className="mr-2" key={i} label={l.lang.name} />
                    ))}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('title')}</TableCell>
                  <TableCell align="left">{parse(infoItem?.title ?? '')}</TableCell>
                </TableRow>
                {data?.type === 'SLIDE' && (
                  <TableRow>
                    <TableCell align="left">{t('imagen')}</TableCell>
                    <TableCell align="left">
                      {data?.image && <Image src={data?.image ?? ''} width={320} height={180} alt="Imagen de la page"></Image>}
                    </TableCell>
                  </TableRow>
                )}
                <TableRow>
                  <TableCell align="left">{t('position')}</TableCell>
                  <TableCell align="left">{data?.position ?? ''}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('createArt')}</TableCell>
                  <TableCell align="left">{formatter.format(new Date(data?.createdAt as unknown as string))}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="left">{t('updateArt')}</TableCell>
                  <TableCell align="left">{formatter.format(new Date(data?.updatedAt as unknown as string))}</TableCell>
                </TableRow>
                {data?.type === 'VIDEO' ? (
                  <TableRow>
                    <TableCell align="left">{t('urlVideo')}</TableCell>
                    <TableCell align="left">
                      <Link href={infoItem?.url ?? ''} target="_blank" className="text-secondary">
                        {infoItem?.title}
                      </Link>
                    </TableCell>
                  </TableRow>
                ) : (
                  <TableRow>
                    <TableCell align="left">{t('imagen')}</TableCell>
                    <TableCell align="left">
                      {data?.image && <Image src={data?.image ?? ''} width={320} height={180} alt="Imagen de la page"></Image>}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </div>
    </>
  );
};

export default withLanguage(CarrouselItemView);
