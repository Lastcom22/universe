import { type FullRepositoryCategory } from '@/components/admin/cms/TagCategories';
import { Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import TabPanel from '@/components/ui-component/TabPanel';
import { Tab, Tabs } from '@mui/material';
import type { Language, Page, PageToWidget, pageToLanguage } from '@prisma/client';
import { useTranslations } from 'next-intl';
import React, {  useState } from 'react';
import parse from 'html-react-parser';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { type Repository } from './RepositoryPageEdit';
import Image from 'next/image';

export type WidgetType = PageToWidget;
type PageType = Page &
  Repository & { categories: FullRepositoryCategory[]; pageInfo: (pageToLanguage & { language: Language })[] } & { widgets: WidgetType[] };

const SimpleHtmlPageEdit = ({ page, getLanguageId }: { page: PageType } & WithLanguageProps) => {
  const t = useTranslations('AdminCms');
  const LanguageId = getLanguageId();
  const [tab, setTab] = useState(0);

  const info = page.pageInfo.find((x) => x.languageId === LanguageId) ?? page.pageInfo[0];

  return (
    <>
      <Tabs value={tab} onChange={(e, newVal) => setTab(newVal as number)}>
        <Tab label={t('details')} />
        <Tab label={t('content')} />
      </Tabs>
      <TabPanel value={tab} index={0} className="h-full">
      <TableContainer component={Paper}>
      <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell colSpan={3}>{t('pageDetails')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell align="left">{t('title')}</TableCell>
                <TableCell align="left">{parse(info?.name ?? '')}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('body')}</TableCell>
                <TableCell align="left">{parse(info?.description ?? '')}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
      </TableContainer>
      </TabPanel>
      <TabPanel value={tab} index={1} className="h-full">
        <TableContainer component={Paper}>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell colSpan={3}>{t('pageDetails')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow>
                <TableCell align="left">ID</TableCell>
                <TableCell align="left">{page.id}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('Translations')}</TableCell>
                <TableCell align="left">
                  {page.pageInfo.map((l, i) => (
                    <Chip className="mr-2" key={i} label={l.language.name} />
                  ))}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('menuSelect')}</TableCell>
                <TableCell align="left">
                  <Chip className="mr-2" label={page.menu ? t('YEAH') : t('No')} />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('emailSelect')}</TableCell>
                <TableCell align="left">
                  <Chip className="mr-2" label={page.email ? t('YEAH') : t('No')} />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('Slug')}</TableCell>
                <TableCell align="left">{page.path}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('createArt')}</TableCell>
                <TableCell align="left">{page.createdAt as unknown as string}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('updateArt')}</TableCell>
                <TableCell align="left">{page.updatedAt as unknown as string}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('imagen')}</TableCell>
                <TableCell align="left">
                  {page.image && <Image src={page.image ?? ''} width={320} height={180} alt="Imagen de la page"></Image>}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </TabPanel>
    </>
  );
};

export default withLanguage(SimpleHtmlPageEdit);
