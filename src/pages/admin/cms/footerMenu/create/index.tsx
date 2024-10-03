import Button from '@/components/ui-component/Button';
import Loader from '@/components/ui-component/Loader';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { TextField } from '@mui/material';
import type { Language } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState, type ReactElement } from 'react';
import Admin from '..';
import FlashMessage from '@/utils/flash-messages/messages';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';

const CreateMenuItem = ({ languages }: { languages: Language[] }) => {
  const t = useTranslations('AdminCms');
  const defaultTranslations = languages.reduce((acc, lan) => {
    return { ...acc, [lan.id]: '' };
  }, {});

  const router = useRouter();
  const save = api.cmsMenuItem.createFooter.useMutation();
  const [loading, setLoading] = useState(false);
  const [url, setUrl] = useState<string | undefined>(undefined);
  const [position, setPosition] = useState(0);
  const [translations, setTranslations] = useState<{ [key: string]: string }>(defaultTranslations);
  const [openFlash, setOpenFlash] = useState(false);

  const handleClick = () => {
    if (Object.keys(translations).filter((cl) => translations[cl]).length === 0 || !url) {
      setOpenFlash(true);
      return;
    }
    setLoading(true);
    save
      .mutateAsync({
        url,
        position,
        translations: Object.keys(translations)
          .filter((cl) => translations[cl])
          .map((tr) => ({ langId: tr, name: translations[tr], url }))
      })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => setLoading(false));
  };

  return (
    <>
      {loading && <Loader />}
      <div className="flex h-full flex-col justify-start gap-6 rounded bg-white p-10">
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
        <Button label={t('add')} classButton="text-white" onClick={handleClick} />
      </div>
    </>
  );
};

export default CreateMenuItem;
CreateMenuItem.messages = ['AdminCms', ...Admin.messages, ...Layout.messages];
CreateMenuItem.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="footer" variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreateMenuItem.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const languages = await prisma.language.findMany({
    where: {
      active: true
    }
  });

  return {
    props: {
      messages,
      setting,
      languages
    }
  };
}
