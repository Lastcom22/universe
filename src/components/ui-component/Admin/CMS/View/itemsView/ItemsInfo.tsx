import { Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { useTranslations } from 'next-intl';
import React from 'react';
import parse from 'html-react-parser';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { api } from '@/utils/api';
import Link from 'next/link';
import Image from 'next/image';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

//Video and link
const ItemsInfo = ({ id, getLanguageId }: { id: string } & WithLanguageProps) => {

const {data, isLoading} = api.pages.getAllItem.useQuery({id})

  const t = useTranslations('AdminCms');
  const LanguageId = getLanguageId();
  const langUser = useUserLanguage();
 

  if(isLoading) return <>....</>

  const infoItem = data?.translations.find((x) => x.langId === LanguageId) ?? data?.translations[0];
  const infoPage = data?.page.pageInfo.find((x) => x.languageId === LanguageId) ?? data?.page.pageInfo[0];

  return (
    <>
    <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <TableContainer component={Paper} className="w-full p-4">
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell colSpan={3}>{t('ContentDetails')}</TableCell>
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
                <TableCell align="left" className='quill-content'>{parse(infoItem?.title ?? '')}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('body')}</TableCell>
                <TableCell align="left" className='quill-content'>{parse(infoItem?.body ?? '')}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('Link')}</TableCell>
                <TableCell align="left">
                  {infoItem?.url && (
                    <Link
                    href={`${infoItem?.url ?? ''}`}
                    target="_blank"
                    className="text-blue-700 hover:text-orange-500"
                  >
                    {'Link'}
                  </Link>
                  )}
                
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('position')}</TableCell>
                <TableCell align="left">
                 {data?.position ?? ''}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('pageName')}</TableCell>
                <TableCell align="left">
                <Link
                    href={`/${data?.page.path ?? ''}`}
                    target="_blank"
                    className="text-blue-700 hover:text-orange-500"
                  >
                    {infoPage?.name ?? ''}
                  </Link>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell align="left">{t('imagen')}</TableCell>
                <TableCell align="left">
                  {data?.image && <Image src={data?.image ?? ''} width={320} height={180} alt="Imagen de la page"></Image>}
                </TableCell>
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
      </div>
    </>
);

};

export default withLanguage(ItemsInfo);
