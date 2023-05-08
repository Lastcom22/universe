import TitleRequired from '@/components/ui-component//TitleRequired';
import { RadioGroup, Radio, FormControlLabel } from '@mui/material';
import { type ChangeEvent } from 'react';

export type RadioButtonInput = { value: string; text: string };

interface RadioButtonsProps {
  defaultValue?: string;
  value?: string;
  options: RadioButtonInput[];
  onChange?: (ev: ChangeEvent<HTMLInputElement>, value: string) => void;
  row?: boolean;
  id: string;
  title?: string;
  required: boolean;
  subtitle?: string;
  containerClassName?: string;
}

export const RadioButtons = ({
  defaultValue,
  value,
  options,
  onChange,
  row,
  id,
  title,
  required,
  subtitle,
  containerClassName
}: RadioButtonsProps) => {
  return (
    <div className={containerClassName}>
      <TitleRequired id={id} title={title} required={required} />
      <RadioGroup
        aria-labelledby="demo-radio-buttons-group-label"
        defaultValue={defaultValue}
        row={row}
        name="radio-buttons-group"
        value={value}
        onChange={onChange}
      >
        {options.map((x) => {
          return <FormControlLabel key={id+x.value} value={x.value} control={<Radio />} label={x.text} />;
        })}
      </RadioGroup>
      <p className="border-b text-right text-[10px] text-primary">{subtitle}</p>
    </div>
  );
};

export default RadioButtons;