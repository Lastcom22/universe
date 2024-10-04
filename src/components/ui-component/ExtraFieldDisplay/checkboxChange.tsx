/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { useState, useEffect, type ChangeEvent } from 'react';
import { Checkbox, FormGroup, FormControlLabel, FormLabel } from '@mui/material';
interface props {
  onChange: (val: string | null | boolean) => void;
  value: string;
  title: string;
  options: string;
  required: boolean;
}
const CheckboxField = ({ value, title, onChange, options, required }: props) => {
  const [checkedValues, setCheckedValues] = useState<{ [key: string]: boolean }>({});
  useEffect(() => {
    const parseValue = () => {
      if (value && value.trim() !== '') {
        try {
          const parsedValue = JSON.parse(value);
          setCheckedValues(parsedValue);
        } catch (error) {
          console.error('Error al analizar la cadena JSON:', error);
        }
      }
    };

    parseValue();
  }, [value]);

  const handleCheckboxChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = event.target;
    const updatedCheckedValues = { ...checkedValues, [name]: checked };

    setCheckedValues(updatedCheckedValues);

    const stringifiedSelectedObject = JSON.stringify(updatedCheckedValues);

    onChange(stringifiedSelectedObject);
  };

  return (
    <>
      <FormLabel component="legend">{title}</FormLabel>
      <FormGroup>
        {options?.split(',').map((option, index) => (
          <FormControlLabel
            required={required}
            key={index}
            control={
              <Checkbox
                checked={checkedValues[option.trim()] || false}
                onChange={(event) => handleCheckboxChange(event)}
                name={option.trim()}
                value={option.trim()}
              />
            }
            label={option.trim()}
          />
        ))}
      </FormGroup>
    </>
  );
};

export default CheckboxField;
