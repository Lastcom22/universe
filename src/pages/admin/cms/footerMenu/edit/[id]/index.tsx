import { Button } from '@mui/material';
import { GUARDS, LAYOUT } from '@/constants';
import useLocalizeOrDefault from '@/hooks/useLocalizeOrDefault';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { type MenuItem, TextField } from '@mui/material';
import type { CmsFooterMenuItem, CmsFooterMenuItemTranslations, Language } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState, type ReactElement } from 'react';
import Admin from '../../..';
import FlashMessage from '@/utils/flash-messages/messages';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

type MenuItem = CmsFooterMenuItem & { translations: (CmsFooterMenuItemTranslations & { lang: Language })[] };

const EditMenuItem = ({ id, menuItem, languages }: { id: string; menuItem: MenuItem; languages: Language[] }) => {
  const t = useTranslations('AdminCms');

  const translate = useLocalizeOrDefault();
  const router = useRouter();
  const update = api.cmsMenuItem.updateFooter.useMutation();

  const translation = translate<CmsFooterMenuItemTranslations & { lang: Language }>(menuItem);

  const defaultTranslations = languages.reduce((acc, lan) => {
    return { ...acc, [lan.id]: menuItem.translations.find((l) => l.langId === lan.id)?.name ?? '' };
  }, {} as { [key: string]: string });

  const [url, setUrl] = useState<string | undefined>(translation?.url ?? undefined);
  const [position, setPosition] = useState<number>(menuItem.position);
  const [translations, setTranslations] = useState<{ [key: string]: string }>(defaultTranslations);
  const [openFlash, setOpenFlash] = useState(false);

  const handleClick = () => {
    if (Object.keys(translations).filter((cl) => translations[cl]).length === 0 || !url) {
      setOpenFlash(true);
      return;
    }
    update
      .mutateAsync({
        id,
        position,
        translations: Object.keys(translations)
          .filter((cl) => translations[cl])
          .map((tr) => ({ langId: tr, name: translations[tr], url, itemId: id }))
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
        <TextField value={url} variant="standard" label={t('menu-item-url')} onChange={(ev) => setUrl(ev.target.value)} />
        <TextField
          value={position}
          variant="standard"
          type={'number'}
          label={t('menu-item-position')}
          onChange={(ev) => setPosition(parseInt(ev.target.value))}
        />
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
      <Button className="border border-solid border-blue-500" onClick={handleClick}>
        {t('update_btn')}
      </Button>
    </div>
  );
};

export default EditMenuItem;

EditMenuItem.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
EditMenuItem.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="footer" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, EditMenuItem.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query;

  const menuItem = await prisma.cmsFooterMenuItem.findUniqueOrThrow({
    where: {
      id: id as string
    },
    include: {
      translations: {
        include: {
          lang: true
        }
      }
    }
  });

  const languages = await prisma.language.findMany({
    where: {
      active: true
    }
  });

  return {
    props: {
      messages,
      setting,
      id,
      menuItem,
      languages
    }
  };
}
