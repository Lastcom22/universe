import Video from '@/components/ui-component/Video';
import Button from '@/components/ui-component/Button';
import { useTranslations } from 'next-intl';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

const videoUrl = '/assets/videos/video-slide.mp4';

const SlideVideo = ({}: { widget: { type: string; title: { es: string; en: string } } }) => {
  const t = useTranslations('Home');

  return (
    <div className=" sm: mt-20 overflow-hidden bg-cover bg-no-repeat lg:rounded-none">
      <div className="sm:hidden lg:flex">
        <Video url={videoUrl} />
      </div>
      <div className="sm:  video-slide-header m-auto max-w-6xl bg-[url('/assets/images/responsive-Video.png')] bg-none pb-10 pt-10 lg:bg-transparent">
        <div className="sm: lg:slide-text">
          <h1 className="border-cyan-5 border-l-8 pb-8 pl-5 pt-8 font-medium text-red-800 sm:border-transparent lg:text-5xl">
            {t('video.h1')}
          </h1>
          <h2 className="border-gray-3 border-b-[1px] pb-8 pl-6 pt-8 sm:border-transparent lg:text-2xl">{t('video.h2')}</h2>
          <h4 className="pb-8  pt-8 sm:pl-6 lg:text-lg">{t('video.h4')}</h4>
          <div className="sm:pl-6">
            <Button classButton="text-white" label={t('video.button')} iconRight={faChevronRight as IconProp} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlideVideo;

SlideVideo.messages = ['Home'];
