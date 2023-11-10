import React, { type FunctionComponent } from 'react';

interface TextAreaProps {
  value?: string;
  onChange?: (value: string) => void;
  rows?: number;
  placeholder?: string;
}

const TextAreaMetabo: FunctionComponent<TextAreaProps> = ({ value, onChange, rows = 4, placeholder = '' }) => {
  return (
    <div>
      <textarea
        className="h-[40px] w-[320px] rounded-md p-2 lg:w-[500px]"
        rows={rows}
        placeholder={placeholder}
        value={value}
        onChange={(ev) => {
          onChange?.(ev.target.value);
        }}
      />
    </div>
  );
};

export default TextAreaMetabo;
