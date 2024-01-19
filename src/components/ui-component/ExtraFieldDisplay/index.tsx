import { ExtraFieldType } from '@prisma/client';
import InputText from '../InputText';
import {
  Autocomplete,
  type AutocompleteRenderInputParams,
  FormLabel,
  Checkbox,
  FormControl,
  Radio,
  RadioGroup,
  FormControlLabel,
  TextField
} from '@mui/material';
import { type SyntheticEvent } from 'react';
import CheckboxField from './checkboxChange';
import TextAreaWithTitle from '../TextAreaWithTitle';
import TitleRequired from '../TitleRequired';

interface Props {
  type: ExtraFieldType;
  id: string;
  title: string;
  require: boolean;
  onChange: (val: string | null | boolean) => void;
  placeholder: string;
  value: string;
  options: string;
}

const ExtraFieldDisplay = ({ type, id, title, require, onChange, placeholder, value, options }: Props) => {
  if (type === ExtraFieldType.CHECK) {
    return <CheckboxField required={require} title={title} onChange={onChange} options={options} value={value} />;
  }
  if (type === ExtraFieldType.STRING || type === ExtraFieldType.NUMBER) {
    return (
      <InputText
        type={type === ExtraFieldType.STRING ? 'search' : 'number'}
        title={title}
        required={require}
        onChange={(val) => onChange(val as string | boolean | null)}
        id={`extra-field-${id}`}
        placeholder={placeholder ?? ''}
        value={value}
      />
    );
  }
  if (type === ExtraFieldType.BOOLEAN) {
    return <FormControlLabel control={<Checkbox onChange={(_, checked) => onChange(checked)} value={value} />} label={title} />;
  }
  if (type === ExtraFieldType.AUTOCOMPLETE) {
    return (
      <>
        <TitleRequired id={id} title={title} required={require} />
        <Autocomplete
          renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={title} />}
          options={options?.split(',').map((it) => it.trim()) ?? []}
          title={title}
          onChange={(event: SyntheticEvent, value: string | null) => onChange(value ?? '')}
          id={`extra-field-${id}`}
          placeholder={placeholder ?? ''}
          value={value}
        />
      </>
    );
  }
  if (type === ExtraFieldType.RADIO) {
    return (
      <FormControl required={require} component="fieldset">
        <FormLabel component="legend">{title}</FormLabel>
        <RadioGroup row aria-label={title} name={`extra-field-${id}`} value={value} onChange={(event) => onChange(event.target.value)}>
          {options?.split(',').map((option, index) => (
            <FormControlLabel key={index} value={option.trim()} control={<Radio />} label={option.trim()} />
          ))}
        </RadioGroup>
      </FormControl>
    );
  }
  if (type === ExtraFieldType.DATE || type === ExtraFieldType.TIME) {
    return (
      <InputText
        title={title}
        required={require}
        id="create-contest-startDate"
        value={value}
        onChange={(val) => onChange(val as string | boolean | null)}
        className="rounded-md border-2 px-4 py-2 focus:outline-none"
        type={type === ExtraFieldType.TIME ? 'time' : 'datetime-local'}
      />
    );
  }
  if (type === ExtraFieldType.LONGTEXT) {
    return (
      <TextAreaWithTitle
        title={title}
        required={require}
        id="create-contest-startDate"
        value={value}
        onChange={(val) => onChange(val as string | boolean | null)}
        className="rounded-md border-2 px-4 py-2 focus:outline-none"
      />
    );
  } else {
    return null;
  }
};

export default ExtraFieldDisplay;
