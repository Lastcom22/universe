import Button from '@/components/ui-component/Button';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { Checkbox, FormControlLabel, InputAdornment, TextField } from '@mui/material';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState, type ReactElement } from 'react';
import Admin from '..';

const CreatePage = () => {
  const t = useTranslations('AdminCategories');
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [contestExclusive, setContestExclusive] = useState(false);
  const [roomExclusive, setRoomExclusive] = useState(false);
  const [selectable, setSelectable] = useState(false);
  const [title, setTitle] = useState('');
  const [color, setColor] = useState('');

  const saveFn = api.category.create.useMutation();

  const doSave = () => {
    setLoading(true);
    saveFn
      .mutateAsync({
        title,
        color: `#${color}`,
		contestExclusive,
		roomExclusive,
		selectable
      })
      .then(() => {
        router.back();
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <>
      <div className="flex h-full flex-col min-h-fit gap-4 bg-white py-12 px-5">
        <TextField
          id="outlined-basic"
          value={title}
          label={t('title')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setTitle(ev.target.value)}
        />
        <TextField
          id="outlined-basic"
          value={color}
          label={t('color')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setColor(ev.target.value.replace('#', ''))}
          InputProps={{
            startAdornment: <InputAdornment position="start">#</InputAdornment>,
            endAdornment: (
              <InputAdornment position="end">
                <div className={`h-4 w-4 bg-[#${color}]`} style={{ background: `#${color}` }}>
                  &nbsp;
                </div>
              </InputAdornment>
            )
          }}
        />
		<FormControlLabel control={<Checkbox checked={contestExclusive} onChange={(_, checked) => setContestExclusive(checked)}/>} label={t("contest_exclusive")} />
		<FormControlLabel control={<Checkbox checked={roomExclusive} onChange={(_, checked) => setRoomExclusive(checked)}/>} label={t("room_exclusive")} />
		<FormControlLabel control={<Checkbox checked={selectable} onChange={(_, checked) => setSelectable(checked)}/>} label={t("selectable")} />
        <Button disabled={loading} label="Add" classButton="text-white" onClick={doSave} />
      </div>
    </>
  );
};

export default CreatePage;
CreatePage.messages = ['AdminCategories', ...Admin.messages, ...Layout.messages];
CreatePage.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.CMS}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CreatePage.messages);

  return {
    props: {
      messages
    }
  };
}
