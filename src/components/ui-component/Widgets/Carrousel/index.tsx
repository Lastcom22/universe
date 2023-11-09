import React from 'react';
import { Navigation, Pagination, A11y, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import parse from 'html-react-parser';
import 'swiper/css/pagination';
import { obtenerIDDeYouTube } from '@/utils/FormatVideo/youtubeFormat';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';

import { Swiper, SwiperSlide } from 'swiper/react';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { type Prisma } from '@prisma/client';
import { type contentCarrousel } from '../../Admin/CMS/Carrousel/View';

const Carrousel = ({ widget, getLanguageId }: { widget: { type: string; content: Prisma.JsonValue } } & WithLanguageProps) => {
  const widgetContent = widget.content as { ids: contentCarrousel[] };
  const ids = widgetContent.ids?.map((id) => id);
  const allIds = ids?.map((item) => item.id);

  const { data, isLoading } = api.carrousel.getAll.useQuery({ id: allIds ?? [] });

  const languageId = getLanguageId();

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="my-10 w-full">
      <Swiper
        pagination={{
          type: 'progressbar'
        }}
        autoplay={{
          delay: 3500,
          disableOnInteraction: false,
        }}
        navigation={true}
        className="mySwiper"
        modules={[Pagination, Navigation, A11y, Autoplay]}
        style={{ height: '400px' }}
      >
        {data?.map((carr) => {
          const info = carr.translations.find((x) => x.langId === languageId) ?? carr.translations[0];
          const video = obtenerIDDeYouTube(info?.url ?? '');
          console.log(video);
          return (
            <SwiperSlide key={carr.id}>
              <div
                className={`flex h-96 w-full items-center p-8 justify-${
                  carr.textAlign === 'TEXT_LEFT' ? 'start' : carr.textAlign === 'TEXT_RIGHT' ? 'end' : 'center'
                }`}
                style={{
                  background: carr.image ? `url(${carr.image}) center/cover no-repeat` : 'rgb(0,127,132)'
                }}
              >
                <div>
                  {carr.type === 'SLIDE' ? (
                    <div>{parse(info?.body ?? '')}</div>
                  ) : (
                    <div>
                      <iframe
                        src={`https://www.youtube.com/embed/${video ?? ''}?si=TIcnOsZHn2VvvMKI`}
                        title={`YouTube Video ${carr.position}`}
                        className="h-80 w-96"
                      ></iframe>
                    </div>
                  )}
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
};

export default withLanguage(Carrousel);
