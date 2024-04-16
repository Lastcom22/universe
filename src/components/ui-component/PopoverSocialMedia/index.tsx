import type { IdeaView } from '@/components/ui-component/Idea';
import {
    EmailShareButton,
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


const PopoverSocialMedia = ({ idea, anchorEl, open, closePopover }: PopoverSocialMediaProps) => {

    function sharedIdea() {
        console.log('compartidoooo')
    }

    return (
        <Popover
            open={open}
            anchorEl={anchorEl}
            onClose={closePopover}
            anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
            }}>
            <div style={{
                padding: '6px',
                marginTop: '5px',
                display: 'flex',
                flexDirection: 'row'
            }}>
                <div className='p-1'>
                    <EmailShareButton
                        url={window.location.href}
                        subject={idea?.title}
                        body={idea?.description}
                        onShareWindowClose={sharedIdea}
                    >
                        <EmailIcon size={24} round />
                    </EmailShareButton>
                </div>
                <div className='p-1'>
                    <FacebookShareButton
                        url={window.location.href}
                        quote={idea?.description}>
                        <FacebookIcon size={24} round />
                    </FacebookShareButton>
                </div>
                <div className='p-1'>
                    <TwitterShareButton
                    hashtags={['ideas4All', 'ideas']}
                        url={window.location.href}
                        title={idea?.title}>
                        <TwitterIcon size={24} round />
                    </TwitterShareButton>
                </div>
                <div className='p-1'>
                    <PinterestShareButton
                        url={window.location.href}
                        description={idea?.description}
                        media={idea.image ? idea.image : window.location.href}>
                        <PinterestIcon size={24} round />
                    </PinterestShareButton>
                </div>
                <div className='p-1'>
                    <LinkedinShareButton
                        url={window.location.href}
                        title={idea?.title}
                        summary={idea?.description}
                        source={window.location.href} >
                        <LinkedinIcon size={24} round />
                    </LinkedinShareButton>
                </div>
            </div>
        </Popover>
    );

};

export default PopoverSocialMedia;
