import Button from '../Button';
import { TextareaAutosize } from '@mui/material';
import { Box, Tabs, Tab } from '@mui/material';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { IdeaView } from '../Idea';

const IdeaComment = ({idea}: {idea: IdeaView}) => {
    const t = useTranslations('IdeaComment');
    const [value, setValue] = useState(0);

    return (
      <div className="mt-10">
          <h2 className="w-1/4 text-xl mb-5">{t("comment-title")}</h2>
          <div className="rounded border shadow-md bg-white p-5">
            <div>
              {!idea.status.isInitial &&
              <Tabs
                indicatorColor="primary"
                textColor="primary"
                value={value}
                onChange={(e, val) => setValue(val)}
              >
                <Tab label="Comments" />
                <Tab label="Contributions" />
              </Tabs>
            }
            </div>
              <div className="flex flex-row">
                <TextareaAutosize className="w-3/4 text-xs resize-none h-1 min-h-fit border-2 p-2" minRows={10} placeholder={t("comment-placeholder")} />
                <div className="w-1/4 bg-cyan-50 text-sky-600 px-4 py-3 ml-3" role="alert">
                    <p className="text-xs border-b-2 border-sky-200 pb-2">{t("comment-info")}</p>
                    <p className="text-xs pt-2">{t("comment-info-additional")}</p>
                </div>
              </div>
            <div className="w-3/4 text-right mt-2">
              <Button label={t("comment-send")} />
            </div>
          </div>
      </div>
    );
};

export default IdeaComment;
