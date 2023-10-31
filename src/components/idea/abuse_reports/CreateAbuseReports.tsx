import SelectWithTitle from '@/components/ui-component/SelectWithTitle';

import TitleRequired from '@/components/ui-component/TitleRequired';
import { TextareaAutosize } from '@mui/material';
import Button from '@/components/ui-component/Button';
import { useTranslations } from 'next-intl';
//import { useRouter } from 'next/router';

const CreateAbuseReport = () => {
  const t = useTranslations('AbuseReport');
  //const router = useRouter();

  return (
    <div className="flex justify-center">
      <div className="h-1/2 w-1/2 max-w-2xl">
        <h1 className="mb-4 flex justify-center text-2xl font-bold">{t('title')}</h1>
        <div className="space-y-4 rounded-md bg-white p-6 shadow-lg">
          <h4 className="mb-4 flex">{t('description')}</h4>
          <div className="flex rounded-md border-b p-2">
            <SelectWithTitle
              title={t('type')}
              label={t('descType')}
              required={true}
              onChange={(val) => console.log(val)}
              className="rounded-md border-2 px-4 focus:outline-none"
              id="Category-select"
              options={[]}
            />
          </div>
          <TitleRequired title={t('reason')} required={true} />
          <TextareaAutosize
            required={true}
            id="create-idea-describe"
            className={`my-2 block w-full rounded-md border-2 border-[#ccc] p-1 px-4 py-2 text-[#555] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eee]`}
            minRows={8}
          />
          <Button classButton="text-white w-full" label={t('send')} />
        </div>
      </div>
    </div>
  );
};

export default CreateAbuseReport;
