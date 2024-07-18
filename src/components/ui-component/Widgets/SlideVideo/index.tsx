/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Video from '@/components/ui-component/Video';
import { useState, useEffect } from 'react';
import './SlideVideo.module.css';
import { type Prisma } from '@prisma/client';
import ImgSildeVideo from '../../imgSildeVideo';
import { faArrowDown } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import useUserLanguage from '@/hooks/useUserLanguage';
import { ParceHtmlDOMPurify } from '@/utils/sanitizedHtml';
import { env } from '@/env.mjs';

const videoUrl = '/assets/videos/video-slide.mp4';
const imageResposive = '/assets/images/FONDO_SIN_FONDO.png';

const SlideVideo = ({ widget }: { widget: { type: string; content: Prisma.JsonValue } }) => {
  const langUser = useUserLanguage();
  const locale = langUser[1]?.toUpperCase() ?? 'es';

  const widgetContent = widget.content as { [key: string]: { title: string; desc: string; type: string; url: string } };
  const content = widgetContent.hasOwnProperty(locale)
    ? widgetContent[locale]!
    : widgetContent[0]
    ? widgetContent[0]
    : { title: '', desc: '', url: '', type: '' };
  const [movil, setMovil] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const newWidth = window.innerWidth >= 768 ? false : true;
      setMovil(newWidth);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  
  const notIsRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT !== 'universe_repsol';

  const renderMultimediaContent = () => {
    if (content.type && content.type.includes('video')) {
      return movil ? <ImgSildeVideo url={imageResposive} /> : <Video url={content.url} />;
    } else if (content.type && content.type.includes('image')) {
      return (movil && !notIsRepsol) ? <></> : <ImgSildeVideo url={content.url} />;
    } else {
      return movil ? <ImgSildeVideo url={imageResposive} /> : <Video url={videoUrl} />;
    }
  };

  const scrollToBottom = () => {
    window.scrollTo({ top: document.body.scrollHeight / 2, behavior: 'smooth' });
  };

  return (
    <div className={`mb-12 overflow-hidden rounded-none bg-cover bg-no-repeat ${notIsRepsol ? 'mr-8' : ''}`}>
      {renderMultimediaContent()}
      <div className={`video-slide-header m-auto ${notIsRepsol ? 'max-w-6xl' : ''} pb-10 `}>
        <div className="slide-text">
          {notIsRepsol && <h1 className="border-l-8 border-primaryDark pb-8 pl-5 pt-8 text-5xl font-medium">{content.title}</h1>}
          <div className={`video-desc ${notIsRepsol ? 'h-[8em] max-sm:p-4' : ''}   quill-content`}>{ParceHtmlDOMPurify(content.desc)}</div>
        </div>
      </div>
      {notIsRepsol && (
        <div className="bottom-10 right-10 mb-8 flex animate-bounce justify-end max-sm:mr-7">
          <FontAwesomeIcon icon={faArrowDown} className="cursor-pointer text-4xl font-black text-primaryDark" onClick={scrollToBottom} />
        </div>
      )}
    </div>
  );
};

export default SlideVideo;
