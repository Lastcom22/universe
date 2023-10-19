
import { useTranslations } from 'next-intl';
import InputText from '@/components/ui-component/InputText';
import 'react-quill/dist/quill.snow.css';
import SimpleTextInput from '@/components/ui-component/SimpleTextInput';
import { Collapse } from '@mui/material';
import { type Language } from '@prisma/client';
import { type RoomLanguageInputInfo } from './CreateRoom';
import TitleRequired from '../ui-component/TitleRequired';

const RoomInfo = ({
  language,
  info,
  manageValues,
}: {
  language: Language;
  info?: RoomLanguageInputInfo;
  manageValues: ({
    langId,
    name,
    description,
    publicDescription
  }: {
    langId: string;
    name?: string;
    description?: string;
    publicDescription?: string;
  }) => void;
}) => {
  const t = useTranslations('Room');

  return (
    <>
     <TitleRequired id={`language-${language.id}`} title={language.name} required={false} />
      <Collapse in={true} timeout="auto" className="my-4 cursor-pointer rounded-lg bg-gray-100 py-1 px-4">
        <InputText
          title={t('title.title')}
          required={true}
          id={`create-contest-title-${language.id}`}
          className="rounded-md border-2 bg-inherit px-4 py-2 focus:outline-none"
          onChange={(val: string) => manageValues({ langId: language.id, name: val })}
          type="search"
          value={info?.info.name}
        />
        <SimpleTextInput
          title={t('description.title')}
          required={true}
          theme="snow"
          changeText={(txt) => manageValues({ langId: language.id, description: txt })}
          id={`create-contest-description-${language.id}`}
          placeholder={t('description.description')}
          selectorContainer={t('description.description')}
          textValue={info?.info.description}
        />
        <SimpleTextInput
          title={t('publicDescription.title')}
          required={false}
          theme="snow"
          changeText={(txt) => manageValues({ langId: language.id, publicDescription: txt })}
          id={`create-room-additional-info-${language.id}`}
          placeholder={t('publicDescription.description')}
          selectorContainer={t('publicDescription.description')}
          textValue={info?.info.publicDescription ?? ''}
        />
      </Collapse>
    </>
  );
};

export default RoomInfo;
