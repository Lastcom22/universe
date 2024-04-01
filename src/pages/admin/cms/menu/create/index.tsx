import Button from '@/components/ui-component/Button';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { FormControl, InputLabel, MenuItem, Select, TextField } from '@mui/material';
import type { CmsMenuItem, Language } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState, type ReactElement, useMemo } from 'react';
import Admin from '..';
import FlashMessage from '@/utils/flash-messages/messages';
import Loader from '@/components/ui-component/Loader';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

const CreateMenuItem = ({ languages, cmsMenuItems }: { languages: Language[]; cmsMenuItems: CmsMenuItem[] }) => {
  const t = useTranslations('AdminCms');
  const defaultTranslations = languages.reduce((acc, lan) => {
    return { ...acc, [lan.id]: '' };
  }, {});

  const router = useRouter();
  const save = api.cmsMenuItem.create.useMutation();
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState<string | undefined>(undefined);
  const [position, setPosition] = useState(0);
  const [type, setType] = useState<string | undefined>(undefined);
  const [parent, setParent] = useState<string | undefined>(undefined);
  const [translations, setTranslations] = useState<{ [key: string]: string }>(defaultTranslations);
  const [openFlash, setOpenFlash] = useState(false);
  const [loading, setLoading] = useState(false);

  useMemo(() => {
    if (openFlash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [openFlash]);

  const handleClick = () => {
    if (Object.keys(translations).filter((cl) => translations[cl]).length === 0 || !url || !title) {
      setOpenFlash(true);
      return;
    }
    setLoading(true);
    save
      .mutateAsync({
        title,
        url,
        parent,
        position,
        translations: Object.keys(translations)
          .filter((cl) => translations[cl])
          .map((tr) => ({ langId: tr, text: translations[tr] }))
      })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        console.log(err);
      });
  };

  return (
    <>
      {loading && <Loader />}
      <div className="flex h-full flex-col justify-start gap-6 rounded bg-white p-10">
        {openFlash && (
          <FlashMessage setOpenFlash={setOpenFlash} open severity="error" title={t('page_directoryAndCollection.flashMessage.title')} />
        )}
        <div className="flex gap-2">
          <TextField value={title} variant="standard" label={t('menu-item-title')} onChange={(ev) => setTitle(ev.target.value)} />
          <TextField value={url} variant="standard" label={t('menu-item-url')} onChange={(ev) => setUrl(ev.target.value)} />
          <TextField
            value={position}
            variant="standard"
            type={'number'}
            label={t('menu-item-position')}
            onChange={(ev) => setPosition(parseInt(ev.target.value))}
          />
        </div>
        <div>
          <FormControl fullWidth>
            <InputLabel id="menu-item-type">{t('menu-item-type-select')}</InputLabel>
            <Select
              labelId="menu-item-type"
              id="menu-item-type"
              value={type}
              label={t('menu-item-type-select')}
              onChange={(ev) => {
                setType(ev.target.value);
              }}
            >
              <MenuItem value={0}>{t('menu-item-type-menu-item')}</MenuItem>
              <MenuItem value={1}>{t('menu-item-type-ideation')}</MenuItem>
            </Select>
          </FormControl>
        </div>
        <div>
          <FormControl fullWidth>
            <InputLabel id="menu-item-parent">{t('menu-item-parent-select')}</InputLabel>
            <Select
              labelId="menu-item-parent"
              id="menu-item-parent"
              value={parent}
              label={t('menu-item-parent-select')}
              onChange={(ev) => {
                setParent(ev.target.value);
              }}
            >
              {cmsMenuItems.map((item) => {
                return (
                  <MenuItem value={item.id} key={item.id}>
                    {item.title}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
        </div>
        <div className="my-2 flex flex-col gap-4">
          {languages.map((lan) => {
            return (
              <TextField
                key={lan.abbreviation}
                value={translations[lan.id]}
                variant="standard"
                label={lan.name}
                onChange={(ev) => setTranslations((prev) => ({ ...prev, [lan.id]: ev.target.value }))}
              />
            );
          })}
        </div>
        <Button label={t('add')} classButton="text-white" onClick={handleClick} />
      </div>
    </>
  );
};

export default CreateMenuItem;
CreateMenuItem.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreateMenuItem.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage='menu' variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreateMenuItem.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const cmsMenuItems = await prisma.cmsMenuItem.findMany({
    where: {
      active: true
    }
  });
  const languages = await prisma.language.findMany({
    where: {
      active: true
    }
  });

  const formattedItems = cmsMenuItems.map((menu) => ({
    ...menu,
    createdAt: DateTimeFormat(menu.createdAt),
    updatedAt: DateTimeFormat(menu.updatedAt)
  }));
  return {
    props: {
      messages,
      setting,
      languages,
      cmsMenuItems: formattedItems
    }
  };
}
