import Button from '@/components/ui-component/Button';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { FormControl, InputLabel, MenuItem, Select, TextField } from '@mui/material';
import type { CmsMenuItem, CmsMenuItemTranslations, Language } from '@prisma/client';
import { CmsMenuItemType } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState, type ReactElement, useMemo } from 'react';
import Admin from '../../..';
import FlashMessage from '@/utils/flash-messages/messages';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';

const EditMenuItem = ({
  id,
  menuItem,
  languages,
  cmsMenuItems
}: {
  id: string;
  menuItem: CmsMenuItem & { translations: (CmsMenuItemTranslations & { lang: Language })[]; parent: CmsMenuItem | null };
  languages: Language[];
  cmsMenuItems: CmsMenuItem[];
}) => {
  const t = useTranslations('AdminCms');

  const defaultTranslations = languages.reduce((acc, lan) => {
    return { ...acc, [lan.id]: menuItem.translations.find((l) => l.langId === lan.id)?.text ?? '' };
  }, {});

  const router = useRouter();
  const update = api.cmsMenuItem.update.useMutation();

  const [title, setTitle] = useState(menuItem.title);
  const [url, setUrl] = useState<string | undefined>(menuItem.url ?? undefined);
  const [position, setPosition] = useState(menuItem.position);
  const [type, setType] = useState<string | undefined>(menuItem.type === CmsMenuItemType.MENU_ITEM ? '0' : '1');
  const [parent, setParent] = useState<string | undefined>(menuItem.parentId ?? undefined);
  const [translations, setTranslations] = useState<{ [key: string]: string }>(defaultTranslations);
  const [openFlash, setOpenFlash] = useState(false);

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
    update
      .mutateAsync({
        id,
        title,
        url,
        parent,
        position,
        translations: Object.keys(translations)
          .filter((cl) => translations[cl])
          .map((tr) => ({ langId: tr, text: translations[tr], itemId: id }))
      })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        console.log(err);
      });
  };

  return (
    <div className="flex h-full flex-col justify-start gap-6  rounded bg-white p-10">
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
      <Button label="Update" classButton="text-white" onClick={handleClick} />
    </div>
  );
};

export default EditMenuItem;

EditMenuItem.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
EditMenuItem.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="menu" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, EditMenuItem.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query;

  const menuItem = await prisma.cmsMenuItem.findUniqueOrThrow({
    where: {
      id: id as string
    },
    include: {
      translations: {
        include: {
          lang: true
        }
      },
      parent: true
    }
  });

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

  const formattedMenuItem = {
    ...menuItem,
    createdAt: DateTimeFormat(menuItem.createdAt),
    updatedAt: DateTimeFormat(menuItem.updatedAt),
    parent: {
      ...menuItem.parent,
      createdAt: DateTimeFormat(menuItem.parent?.createdAt),
      updatedAt: DateTimeFormat(menuItem.parent?.updatedAt)
    }
  };
  return {
    props: {
      messages,
      setting,
      id,
      menuItem: formattedMenuItem,
      languages,
      cmsMenuItems: formattedItems
    }
  };
}
