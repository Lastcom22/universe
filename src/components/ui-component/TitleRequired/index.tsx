/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';

interface TitleRequiredProps {
  id?: string;
  title?: string;
  required?: boolean;
  noneMargin?: boolean;
}
const TitleRequired = ({ id, title, required, noneMargin }: TitleRequiredProps) => {
  return (
    <>
      {title && (
        <label htmlFor={id} className={`block font-semibold ${noneMargin ? 'sm:-mb-3' : 'mb-2'} `}>
          {required ? (
            <abbr title="necesario" className="cursor-help">
              *
            </abbr>
          ) : (
            ''
          )}
          {title}
        </label>
      )}
    </>
  );
};

TitleRequired.displayName = 'TitleRequired';

export default TitleRequired;
