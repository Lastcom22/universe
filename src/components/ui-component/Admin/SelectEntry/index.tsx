import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import { useTranslations } from 'next-intl';
import { type AutocompleteInput } from '../../AutocompleteWithTitle';

const SelectEntry = ({
  label,
  value,
  options,
  namespace = 'Admin',
  editing,
  setData
}: {
  label: string;
  value: string | null;
  namespace?: string;
  options: AutocompleteInput[];
  editing?: boolean;
  setData?: (val: string) => void;
}) => {
  const t = useTranslations(namespace);

  return (
    <div className="flex w-full">
      <span className="mr-2 font-bold">{t(label)}:</span>
      {editing ? (
        <>
          <FormControl fullWidth>
            <InputLabel id={`${label}-label`}>{t(label)}</InputLabel>
            <Select
              labelId={`${label}-label`}
              id={`${label}`}
              value={value}
              label={t(label)}
              onChange={(ev) => {
                setData?.(ev.target.value as string);
              }}
            >
              {options.map((item) => {
                return (
                  <MenuItem key={item.id} value={item.id}>
                    {item.label}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
        </>
      ) : (
        <span>{options.find((opt) => opt.id === value)?.label ?? ''}</span>
      )}
    </div>
  );
};

export default SelectEntry;
