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
import React, { useState, type ReactElement } from 'react';
import Admin from '..';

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

  const handleClick = () => {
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
  console.log(Object.keys(translations).filter((cl) => cl));

  return (
    <div className="flex h-full flex-col justify-start gap-6 rounded bg-white p-10">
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
      <Button label="Add" classButton="text-white" onClick={handleClick} />
    </div>
  );
};

export default CreateMenuItem;
CreateMenuItem.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreateMenuItem.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreateMenuItem.messages);
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  const cmsMenuItems = await prisma.cmsMenuItem.findMany();
  const languages = await prisma.language.findMany();

  const formattedItems = cmsMenuItems.map((menu) => ({
    ...menu,
    createdAt: formatter.format(menu.createdAt),
    updatedAt: formatter.format(menu.updatedAt)
  }));
  return {
    props: {
      messages,
      languages,
      cmsMenuItems: formattedItems
    }
  };
}
