/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Video from '@/components/ui-component/Video';
import { useLocale } from 'next-intl';
import { type GetStaticPropsContext } from 'next';
import { getLocaleMessages } from '@/utils/messages';
import parse from 'html-react-parser';

import './SlideVideo.module.css';
import { type Prisma } from '@prisma/client';

const videoUrl = '/assets/videos/video-slide.mp4';

const SlideVideo = ({ widget }: { widget: { type: string; content: Prisma.JsonValue } }) => {
  const locale = useLocale().toUpperCase();
  const widgetContent = widget.content as { [key: string]: { title: string; desc: string } };
  const content = widgetContent.hasOwnProperty(locale) ? widgetContent[locale]! : { title: '', desc: '' };

  return (
    <div className="mt-20 overflow-hidden rounded-none bg-cover bg-no-repeat">
      <Video url={videoUrl} />
      <div className="video-slide-header m-auto max-w-6xl pt-10 pb-10">
        <div className="slide-text">
          <h1 className="border-l-8 border-cyan-500 pt-8 pb-8 pl-5 text-5xl font-medium">{content.title}</h1>
          <div className="video-desc">{parse(content.desc)}</div>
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
