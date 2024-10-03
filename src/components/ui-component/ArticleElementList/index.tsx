import { type ReactElement } from 'react';

interface ArticleElementListProps {
  variant?: boolean;
  children?: ReactElement | ReactElement[];
}

export const ArticleElementList = ({ variant, children }: ArticleElementListProps) => {
  return (
    <>
      <div
        className={`
        ${variant ? 'bg-white text-black' : 'bg-primary text-white'} 
        mb-5 flex w-full flex-row justify-between gap-2 rounded-md border border-primary px-5 py-2`}
      >
        {children}
      </div>
    </>
  );
};

export default ArticleElementList;
