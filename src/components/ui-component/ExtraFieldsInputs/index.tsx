import { Checkbox, FormControlLabel } from '@mui/material';
import InputText from '../InputText';
import SelectWithTitle from '../SelectWithTitle';
import SimpleTextInput from '../SimpleTextInput';
import { ExtraFieldType } from '@prisma/client';
import { Button } from '@mui/material';
import { useTranslations } from 'next-intl';

const typeOptions = () => {
  return [
    {
      text: ExtraFieldType.STRING,
      value: ExtraFieldType.STRING
    },
    {
      text: ExtraFieldType.AUTOCOMPLETE,
      value: ExtraFieldType.AUTOCOMPLETE
    },
    {
      text: ExtraFieldType.BOOLEAN,
      value: ExtraFieldType.BOOLEAN
    },
    {
      text: ExtraFieldType.NUMBER,
      value: ExtraFieldType.NUMBER
    },
    {
      text: ExtraFieldType.TIME,
      value: ExtraFieldType.TIME
    },
    {
      text: ExtraFieldType.LONGTEXT,
      value: ExtraFieldType.LONGTEXT
    },
    {
      text: ExtraFieldType.RADIO,
      value: ExtraFieldType.RADIO
    },
    {
      text: ExtraFieldType.DATE,
      value: ExtraFieldType.DATE
    },
    {
      text: ExtraFieldType.CHECK,
      value: ExtraFieldType.CHECK
    }
  ];
};

interface Props {
  title: string;
  setTitle: (val: string) => void;
  className: string;
  setClass: (val: string) => void;
  identification: string;
  setIdentification: (val: string) => void;
  placeholder: string;
  setPlaceholder: (val: string) => void;
  options: string;
  setOptions: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  type: ExtraFieldType;
  setType: (val: string) => void;
  require: boolean;
  user: boolean;
  setRequire: () => void;
  hide: boolean;
  setHide: () => void;
  mutation: () => void;
  position: number;
  setPosition: (val: number) => void;
}

const ExtraFieldsInput = ({
  title,
  setTitle,
  user,
  className,
  setClass,
  identification,
  setIdentification,
  placeholder,
  setPlaceholder,
  options,
  setOptions,
  description,
  setDescription,
  type,
  setType,
  position,
  setPosition,
  require,
  setRequire,
  hide,
  setHide,
  mutation
}: Props) => {
  const t = useTranslations('CreateEditExtraFields');

  return (
    <div className="h-full w-full rounded-xl bg-white p-10 drop-shadow-lg sm:w-4/6">
      <InputText
        type="search"
        title={t('title')}
        required
        onChange={(val) => setTitle(val as string)}
        id="ideaExtraField-title"
        placeholder={t('title')}
        value={title}
      />
      <InputText
        type="search"
        title={t('identification')}
        required
        onChange={(val) => setIdentification(val as string)}
        id="ideaExtraField-identification"
        placeholder={t('identification')}
        value={identification}
      />
      <InputText
        type="search"
        title={t('placeholder')}
        onChange={(val) => setPlaceholder(val as string)}
        id="ideaExtraField-placeholder"
        placeholder={t('placeholder')}
        value={placeholder}
      />
      <InputText
        type="search"
        title={t('options')}
        onChange={(val) => setOptions(val as string)}
        id="ideaExtraField-options"
        placeholder={t('optionsDetails')}
        value={options}
      />
      {!user && (
        <SimpleTextInput
          title={t('description')}
          changeText={(val) => setDescription(val)}
          id="ideaExtraField-description"
          placeholder={t('description')}
          textValue={description}
        />
      )}
      <div className="mt-9">
        <SelectWithTitle
          options={typeOptions()}
          id="ideasExtraField-type"
          label={t('type')}
          required
          onChange={(val) => setType(val)}
          value={type}
        />
      </div>

      <InputText
        type="search"
        title={t('class')}
        onChange={(val) => setClass(val as string)}
        id="ideaExtraField-title"
        placeholder={t('class')}
        value={className}
      />
      <InputText
        type="number"
        title={t('position')}
        onChange={(val: string) => setPosition(parseInt(val))}
        id="ideaExtraField-number"
        value={position}
      />
      <div>
        <FormControlLabel control={<Checkbox onChange={setRequire} value={require} checked={require} />} label={t('required')} />
        <FormControlLabel control={<Checkbox onChange={setHide} value={hide} checked={hide} />} label={t('hide')} />
      </div>
      <div className="flex justify-end">
        <Button
          className="border-solid border-blue-400 bg-blue-500 text-white hover:border-solid hover:border-blue-500 hover:bg-white hover:text-sky-500"
          onClick={mutation}
        >
          {t('send')}
        </Button>
      </div>
    </div>
  );
};

export default ExtraFieldsInput;
