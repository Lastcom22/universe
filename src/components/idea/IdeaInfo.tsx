import { Collapse } from '@mui/material';
import InputText from '../ui-component/InputText';
import SimpleTextInput from '../ui-component/SimpleTextInput';
import { useTranslations } from 'next-intl';
export type IdeaInputInfo = {
  title: string
  description: string;
  setTitle: (val: string) => void;
  setDescription: (val: string) => void;
};

const IdeaInfo = ({
  title,
  description,
  setTitle,
  setDescription
}: IdeaInputInfo) => {
  const t = useTranslations('IdeaInfo');

  return (
    <>
      <Collapse in={true} timeout="auto" className="my-4 rounded-lg px-4 py-1">
        <InputText
          title={t('title.title')}
          required={true}
          id={`create-idea-title`}
          onChange={(val: string) => {
            setTitle(val);
          }}
          value={title}
          className="rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
          type="search"
          placeholder={t('title.description')}
          subtitle={t('title.subtitle')}
        />
        <SimpleTextInput
          title={t('body.title')}
          required={true}
          theme="snow"
          textValue={description}
          changeText={(val: string) => {
            setDescription(val);
          }}
          id={`create-idea-description`}
          placeholder={t('body.description')}
          selectorContainer={t('body.description')}
          subtitle={t('body.subtitle')}
        />
      </Collapse>
    </>
  );
};

export default IdeaInfo;
