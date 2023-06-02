import CreateIdea from '@/components/idea/CreateIdea';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useState, type ReactElement } from 'react';
import Layout from '@/layout';
import { LAYOUT } from '@/constants';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { useTranslations } from 'next-intl';
import Admin from '..';
import { Button, InputAdornment, Link, TextField } from '@mui/material';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';

function Page() {
  const router = useRouter();
  const t = useTranslations('AdminConfig');
  const [name, setName] = useState('');
  const [color, setColor] = useState('');

  const saveFn = api.tag.create.useMutation();

  const doSave = () => {
    console.log({ name, color });
    
    saveFn
      .mutateAsync({
        name,
        color: `#${color}`
      })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        console.error(err);
      });
  };

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <ArticleWithTitle title={t('add_tag')} />
        <TextField
          id="outlined-basic"
          value={name}
          label={t('name_tag')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setName(ev.target.value)}
        />
        <TextField
          id="outlined-basic"
          value={color}
          label={t('color_tag')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setColor(ev.target.value.replace("#",""))}
          InputProps={{
            startAdornment: <InputAdornment position='start'>#</InputAdornment>,
            endAdornment: <InputAdornment position='end'><div className={`w-4 h-4 bg-[#${color}]`} style={{background: `#${color}`}}>&nbsp;</div></InputAdornment>
          }}
        />
       
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button disabled={!name || !color} onClick={doSave} className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:text-blue-500">
            {t('save_tag')}
          </Button>

          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('cancel_tag')}
          </Button>
        </div>
      </div>
    </>
  );
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export default Page;
Page.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);

  return {
    props: {
      messages
    }
  };
}
