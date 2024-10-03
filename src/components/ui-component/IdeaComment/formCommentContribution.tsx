/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Button from '@/components/ui-component/Button';
import { TextareaAutosize, Tooltip } from '@mui/material';

import * as React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import type { FormEventHandler } from 'react';

export interface FormCommentContributionProps {
  isContribution: boolean;
  isPosting: boolean;
  commentposibility?: boolean;
  handleSubmit?: FormEventHandler<HTMLFormElement>;
  textPlaceholder?: string;
  textInfo?: string;
  TooltipErrorComment?: string;
  textInfoAdditional?: string;
  textSend: string;
}

const FormCommentContribution = React.forwardRef(
  (
    {
      isContribution,
      commentposibility,
      TooltipErrorComment,
      isPosting,
      handleSubmit,
      textPlaceholder,
      textInfo,
      textInfoAdditional,
      textSend
    }: FormCommentContributionProps,
    ref: React.ForwardedRef<HTMLFormElement>
  ) => {
    return (
      <>
        <form onSubmit={handleSubmit} ref={ref}>
          <div className="flex flex-row max-sm:flex-col">
            <input type="hidden" name="isContribution" value={isContribution ? 1 : undefined} />
            <TextareaAutosize
              disabled={isPosting}
              name="comment"
              className="h-1 min-h-fit w-3/4 resize-none border-2 p-2 text-xs max-sm:w-full"
              minRows={10}
              placeholder={textPlaceholder}
            />
            <div className="my-2 ml-3 w-1/4 bg-cyan-50 px-4 py-3 text-sky-600 max-sm:w-full" role="alert">
              <p className="border-b-2 border-sky-200 pb-2 text-xs">{textInfo}</p>
              <p className="pt-2 text-xs">{textInfoAdditional}</p>
            </div>
          </div>
          <div className="mt-2 w-3/4 flex-row text-right">
            {isPosting && (
              <span className="m-3">
                <CircularProgress size={15} />
              </span>
            )}
            {(commentposibility || isContribution) && (
              <Button classButton="text-white" disabled={isPosting} type="submit" label={textSend} />
            )}
          </div>
        </form>
        {!commentposibility && !isContribution && (
          <div className="flex">
            <Tooltip title={TooltipErrorComment} className="flex justify-end">
              <div>
                <Button classButton="text-white" disabled label={textSend} onClick={() => console.log('error')} />
              </div>
            </Tooltip>
          </div>
        )}
      </>
    );
  }
);

FormCommentContribution.displayName = 'FormCommentContribution';

export default FormCommentContribution;
