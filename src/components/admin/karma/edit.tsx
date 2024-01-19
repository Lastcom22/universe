import { useState } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { useTranslations } from 'next-intl';
import { Button, TextField } from '@mui/material';
import { api } from '@/utils/api';
import { useRouter } from 'next/router';
import {type Karma } from '@prisma/client';

const EditKarma = ({ KarmaPoints }: { KarmaPoints: Karma }) => {
    const UpdateKarma = api.karma.update.useMutation();
    const router = useRouter();
    const t = useTranslations('AdminConfig.karma');
    const [value, setValue] = useState(KarmaPoints.value);
    const [name, setName] = useState(KarmaPoints.name);

    const update = () => {
        UpdateKarma.mutateAsync({
            id: KarmaPoints.id,
            name: name, 
            value: Number(value),
          })
          .then(() => router.back())
          .catch((err) => console.log(err))
    }
  
    return (
      <>
        <div className="w-full sm:w-4/6 bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <ArticleWithTitle title={t('title')} />
        <TextField
          id="outlined-basic"
          value={name}
          label={t('name')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setName(ev.target.value)}
        />
        <TextField
          id="outlined-basic"
          value={value}
          label={t('value')}
          variant="outlined"
          type='number'
          className="my-4 w-full"
          onChange={(ev) => setValue(parseInt(ev.target.value))}
        />
         <div className="flex w-full flex-row gap-2 pt-10">
          <Button disabled={!name || !value } onClick={update} className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:text-blue-500">
            {t('update')}
          </Button>

          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('cancel')}
          </Button>
        </div>
        </div>
      </>
    );
  };
  
  export default EditKarma;