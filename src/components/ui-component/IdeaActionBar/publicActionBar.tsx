/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { faShareAlt, faThumbsUp, faHeart } from '@fortawesome/free-solid-svg-icons';
import type { IdeaView } from '@/components/ui-component/Idea';
import ButtonCircle from '@/components/ui-component/ButtonCircle';
import { Tooltip } from '@mui/material';
import PopoverSocialMedia from '@/components/ui-component/PopoverSocialMedia';
import React from 'react';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

const IdeaActionBarPublic = ({
  idea
}: { idea: IdeaView }) => {
  const router = useRouter();

  const t = useTranslations('IdeaDetail');

  const [openPopover, setOpenPopover] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);


  const handleClickPopover = (e: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(e.currentTarget);
    setOpenPopover(true);
  };

  const handleClosePopover = () => {
    setAnchorEl(null);
    setOpenPopover(false);
  };

  const redirect = () =>{
    router.push({pathname: '/login', query: {redirect_to: `/ideas/${idea.id}/view`} }).then(()=> router.reload())
  }

  return (
    <>
      <div className="fixed bottom-0 right-0 z-20 my-2 -mb-1 flex w-full flex-row justify-center bg-white p-3 max-sm:gap-3 sm:static sm:z-0 sm:mb-2 sm:justify-end sm:bg-transparent sm:p-0">
        <PopoverSocialMedia idea={idea} anchorEl={anchorEl} open={openPopover} closePopover={handleClosePopover} />
        <Tooltip title={t('share')}>
          <div>
            <ButtonCircle
              ideaCardClass="bg-white text-secondary hover:shadow-md hover:bg-secondary hover:text-white"
              ideaViewClass={true}
              onlyOnceClick={false}
              icon={faShareAlt as IconProp}
              active={false}
              onClick={handleClickPopover}
            />
          </div>
        </Tooltip>
        <Tooltip title={t('vote')}>    
          <div>
            <ButtonCircle
              ideaCardClass={`bg-white text-secondary hover:shadow-md hover:bg-secondary hover:text-white`}
              ideaViewClass={true}
              onlyOnceClick={false}
              icon={faThumbsUp as IconProp}
              active={false}
              onClick={redirect}
            />
          </div>
        </Tooltip>
        <Tooltip title={t('favorite')}>
          <div>
            <ButtonCircle
              ideaCardClass="bg-white text-secondary hover:shadow-md hover:bg-secondary hover:text-white"
              ideaViewClass={true}
              onlyOnceClick={false}
              icon={faHeart as IconProp}
              active={false}
              onClick={redirect}
            />
          </div>
        </Tooltip>
      </div>
    </>
  );
};

export default IdeaActionBarPublic;
