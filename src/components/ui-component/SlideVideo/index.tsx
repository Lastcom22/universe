import Video from '@/components/ui-component/Video';
import Button from '@/components/ui-component/Button';
import { useTranslations } from 'next-intl';
import { type GetStaticPropsContext } from 'next';
import { getLocaleMessages } from '@/utils/messages';
import { faChevronRight } from '@fortawesome/free-solid-svg-icons';

const videoUrl = '/assets/videos/video-slide.mp4'


const SlideVideo = ({}: {widget: {type: string, title: {es: string, en:string}}}) => {
    const t = useTranslations("Home")
    
    return (
        <div className=" sm: lg:rounded-none bg-cover bg-no-repeat mt-20 overflow-hidden">
        <div className='sm:hidden lg:flex'><Video url={videoUrl}/></div>
        <div className="sm:  bg-[url('/assets/images/responsive-Video.png')] lg:bg-transparent bg-[url('/assets/images/responsive-Video.png')] video-slide-header max-w-6xl m-auto pt-10 pb-10">
            <div className="sm: lg:slide-text">
            <h1 className="sm:border-transparent text-red-800 lg:text-5xl font-medium pt-8 pb-8 pl-5 border-l-8 border-cyan-5">{t("video.h1")}</h1>
            <h2 className="sm:border-transparent pl-6 lg:text-2xl pt-8 pb-8 border-b-[1px] border-gray-3">{t("video.h2")}</h2>
            <h4 className="sm:pl-6  lg:text-lg pt-8 pb-8">{t("video.h4")}</h4>
            <div className='sm:pl-6'><Button classButton=' text-white' label={t("video.button")} iconRight={faChevronRight}/></div>
            </div>
        </div>
    </div>
    );
};

  export default SlideVideo;
  
  SlideVideo.messages = ['Home'];

  export async function getStaticProps({ locale }: GetStaticPropsContext) {
    const messages = await getLocaleMessages(locale, SlideVideo.messages);
    return {
      props: {
        messages
      }
    };
  }
  
