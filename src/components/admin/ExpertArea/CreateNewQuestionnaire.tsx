import { useState } from 'react';
import ArticleWithTitle from '@/components/ui-component/ArticleWithTitle';
import { useTranslations } from 'next-intl';
import { Button, Checkbox, FormControlLabel, FormGroup, TextField } from '@mui/material';
import { useRouter } from 'next/router';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import SelectWithTitle, { type SelectInput } from '@/components/ui-component/SelectWithTitle';

const CreateQuestionnaire = ({ toggleToast }: WithSnackbarProps) => {
  const router = useRouter();
  const t = useTranslations('AdminConfig.CreateQuestionnaire');
  const [title, setTitle] = useState('');
  const [active, setActive] = useState(false);
  const [type, setType] = useState('');

console.log({title, active, type})
  const TypeOptions = [
    {
      value: 'TECH',
      text: 'TECH'
    },
    {
      value: 'VIABILITY',
      text: 'VIABILITY'
    }
  ] as SelectInput[];

  return (
    <>
      <div className="w-full bg-white px-5 pb-10 pt-10 shadow shadow-gray-400">
        <ArticleWithTitle title={t('NewQuestionsComponent')} />
        <TextField
          id="outlined-basic"
          value={title}
          label={t('title')}
          variant="outlined"
          className="my-4 w-full"
          onChange={(ev) => setTitle(ev.target.value)}
        />
        <FormGroup>
          <FormControlLabel control={<Checkbox onChange={(e)=> setActive(e.target.checked)}/>} label={t('active')} />
        </FormGroup>
        <SelectWithTitle
          title={t('type')}
          required={false}
          onChange={(val) => {
            setType(val);
          }}
          className="rounded-md border-2 px-4 focus:outline-none "
          id="Problem-select"
          options={TypeOptions}
          containerClassName="border-b"
        />
        <div className="flex w-full flex-row gap-2 pt-10">
          <Button
            disabled={!title}
            onClick={() =>  toggleToast('click')}
            className="border-solid border-blue-500 bg-blue-500 text-white hover:border hover:bg-blue-900"
          >
            {t('save')}
          </Button>

          <Button className="border border-solid border-blue-500" onClick={() => router.back()}>
            {t('cancel')}
          </Button>
        </div>
      </div>
    </>
  );
};

export default withSnackbar(CreateQuestionnaire);
