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
  LinkedinIcon
} from 'react-share';
import type { FullRepositoryItem } from '@/pages/[slug]/[item]';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';

const PopoverSocialMediaRepository = ({ item, getLanguageId }: { item: FullRepositoryItem } & WithLanguageProps) => {
  const language = getLanguageId();
  const ItemInfo = item?.translations?.find((x) => x.langId === language) || item?.translations[0];

  function sharedIdea() {
    console.log('compartidooofo');
  }

  return (
    <div className="flex">
      <div>
        {typeof window !== 'undefined' && (
          <EmailShareButton
            url={window.location.href}
            subject={ItemInfo?.title}
            body={item?.type === 'LINK' ? ItemInfo?.url ?? '' : item?.attachments[0]?.path ?? ''}
            onShareWindowClose={sharedIdea}
          >
            <EmailIcon size={24} round />
          </EmailShareButton>
        )}
      </div>
      <div>
        {typeof window !== 'undefined' && (
          <FacebookShareButton
            url={window.location.href}
            quote={item?.type === 'LINK' ? ItemInfo?.url ?? '' : item?.attachments[0]?.path ?? ''}
          >
            <FacebookIcon size={24} round />
          </FacebookShareButton>
        )}
      </div>
      <div>
        {typeof window !== 'undefined' && (
          <TwitterShareButton url={window.location.href} title={ItemInfo?.title}>
            <TwitterIcon size={24} round />
          </TwitterShareButton>
        )}
      </div>
      <div>
        {typeof window !== 'undefined' && (
          <PinterestShareButton
            url={window.location.href}
            description={item?.type === 'LINK' ? ItemInfo?.url ?? '' : item?.attachments[0]?.path ?? ''}
            media={item.image ? item?.image : window.location.href}
          >
            <PinterestIcon size={24} round />
          </PinterestShareButton>
        )}
      </div>
      <div>
        {typeof window !== 'undefined' && (
          <LinkedinShareButton
            url={window.location.href}
            title={ItemInfo?.title}
            summary={ItemInfo?.body}
            source={item?.type === 'LINK' ? ItemInfo?.url ?? '' : item?.attachments[0]?.path ?? ''}
          >
            <LinkedinIcon size={24} round />
          </LinkedinShareButton>
        )}
      </div>
    </div>
  );  
};

export default withLanguage(PopoverSocialMediaRepository);
