/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

interface TitleRequiredProps {
  id: string;
  label?: string;
  required?: boolean;
}
const TitleRequired = ({ id, label, required }: TitleRequiredProps) => {
  return (
    <>
      {!!label && (
        <label htmlFor={id} className="block font-semibold mb-2">
          {required ? (
            <abbr title="necesario" className="cursor-help">
              *
            </abbr>
          ) : (
            ''
          )}
          {label}
        </label>
      )}
    </>
  );
};

TitleRequired.displayName = 'TitleRequired';

export default TitleRequired;
