/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Button from '@/components/ui-component/Button';
import { TextareaAutosize } from '@mui/material';

import * as React from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import type { FormEventHandler } from 'react';

export interface FormCommentContributionProps {
    isContribution: boolean
    isPosting: boolean
    handleSubmit?: FormEventHandler<HTMLFormElement>
    textPlaceholder?: string
    textInfo?: string
    textInfoAdditional?: string
    textSend: string
  }

const FormCommentContribution = React.forwardRef(({isContribution, isPosting, handleSubmit, textPlaceholder, textInfo, textInfoAdditional, textSend }: FormCommentContributionProps, ref: React.ForwardedRef<HTMLFormElement>) => {
    
    return (
    <>
        <form onSubmit={handleSubmit} ref={ref}>
            <div className="flex flex-row max-sm:flex-col">
                <input type="hidden" name="isContribution" value={isContribution ? 1 : undefined} />
                <TextareaAutosize disabled={isPosting} name="comment" className="w-3/4 text-xs resize-none h-1 min-h-fit border-2 p-2 max-sm:w-full" minRows={10} placeholder={textPlaceholder} />
                <div className="w-1/4 bg-cyan-50 text-sky-600 px-4 py-3 ml-3 max-sm:w-full ml-0 my-2" role="alert">
                    <p className="text-xs border-b-2 border-sky-200 pb-2">{textInfo}</p>
                    <p className="text-xs pt-2">{textInfoAdditional}</p>
                </div>
            </div>
            <div className="w-3/4 text-right mt-2 flex-row">
                {isPosting &&
                    <span className="m-3">
                        <CircularProgress size={15} />
                    </span>
                }
                <Button classButton='text-white' disabled={isPosting} type="submit" label={textSend} />
            </div>
        </form>
    </>
    );
});

FormCommentContribution.displayName = "FormCommentContribution"

export default FormCommentContribution;
