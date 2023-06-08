import type { IdeaView } from '@/components/ui-component/Idea';
import { EmailShareButton,
         EmailIcon,
         FacebookShareButton, 
         FacebookIcon,
         TwitterShareButton,
         TwitterIcon,
         PinterestShareButton,
         PinterestIcon,
         LinkedinShareButton,
         LinkedinIcon,
         } from 'react-share';
import { Popover } from '@mui/material';

export interface PopoverSocialMediaProps {
    idea: IdeaView
    anchorEl: HTMLButtonElement | null
    open: boolean;
    closePopover: () => void;
  }


const PopoverSocialMedia = ({idea, anchorEl, open, closePopover}: PopoverSocialMediaProps ) => {

    const ideaInfo = idea.ideaInfo.find(x=>x.languageId===idea.languageId) || idea.ideaInfo[0]

    const sharedIdea = () => {
        console.log('compartidoooo')
    };

    
	return (
            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={closePopover}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}>
                <div className='flex p-1'>
                    <div className="absolute "></div>
                    <div className='p-1'>
                        <EmailShareButton
                            url={window.location.href}
                            subject={ideaInfo?.title}
                            body={ideaInfo?.description}
                            onShareWindowClose={sharedIdea}
                            >
                            <EmailIcon size={24} round />
                        </EmailShareButton>
                    </div>
                    <div className='p-1'>
                        <FacebookShareButton
                            url={window.location.href}
                            quote={ideaInfo?.description}>
                            <FacebookIcon size={24} round />
                        </FacebookShareButton>
                    </div>
                    <div className='p-1'>
                        <TwitterShareButton
                            url={window.location.href}
                            title={ideaInfo?.title}>
                            <TwitterIcon size={24} round />
                        </TwitterShareButton>
                    </div>
                    <div className='p-1'>
                        <PinterestShareButton
                            url={window.location.href}
                            description={ideaInfo?.description}
                            media={idea.image ? idea.image : window.location.href}>
                            <PinterestIcon size={24} round />
                        </PinterestShareButton>
                    </div>
                    <div className='p-1'>
                        <LinkedinShareButton
                            url={window.location.href}
                            title={ideaInfo?.title}
                            summary={ideaInfo?.description}
                            source={window.location.href} >
                            <LinkedinIcon size={24} round />
                        </LinkedinShareButton>
                    </div>
                </div>
            </Popover>
      );
	
};

export default PopoverSocialMedia;
