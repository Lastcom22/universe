import React, { useState, useEffect } from 'react';
import Player from 'react-player';
import { env } from '@/env.mjs';
import { Navigation, Pagination, A11y, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { Swiper, SwiperSlide } from 'swiper/react';
import { api } from '@/utils/api';
import Loader from '@/components/ui-component/Loader';
import { type Prisma } from '@prisma/client';
import { type contentCarrousel } from '../../Admin/CMS/Carrousel/View';
import { ParceHtmlDOMPurify } from '@/utils/sanitizedHtml';

const Carrousel = ({ widget, getLanguageId }: { widget: { type: string; content: Prisma.JsonValue } } & WithLanguageProps) => {
  const widgetContent = widget.content as { ids: contentCarrousel[] };
  const ids = widgetContent.ids?.map((id) => id);
  const allIds = ids?.map((item) => item.id);
  const [playerWidth, setPlayerWidth] = useState(600);

  useEffect(() => {
    const handleResize = () => {
      const newWidth = window.innerWidth >= 768 ? 600 : 300;
      setPlayerWidth(newWidth);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const { data, isLoading } = api.carrousel.getAll.useQuery({ id: allIds ?? [] });

  const languageId = getLanguageId();

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="max-w-6xl mx-auto mb-12 w-full">
      <Swiper
        pagination={{
          type: 'bullets',
          clickable: true,
          clickableClass: 'text-black'
        }}
        autoplay={{
          delay: 4500,
          pauseOnMouseEnter: true,
          disableOnInteraction: false
        }}
        navigation={true}
        className="mySwiper"
        modules={[Pagination, Navigation, A11y, Autoplay]}
        style={{
          height: '400px',
          '--swiper-navigation-color': '#f2f1f1',
          '--swiper-pagination-color': '#f2f1f1'
        } as React.CSSProperties}
      >
        {data?.map((carr) => {
          const info = carr.translations.find((x) => x.langId === languageId) ?? carr.translations[0];

          return (
            <SwiperSlide key={carr.id}>
              <div
                className={`flex h-96 w-full active:cursor-grab items-center justify-${
                  carr.textAlign === 'TEXT_LEFT' ? 'start' : carr.textAlign === 'TEXT_RIGHT' ? 'end' : 'center'
                }`}
                style={{
                  background: carr.image ? `url(${carr.image}) no-repeat` : env.NEXT_PUBLIC_TERTIARY,
                  backgroundSize: '100% 95%'
                }}
              >
                <div>
                  {carr.type === 'SLIDE' ? (
                    <div className='quill-content'>{ParceHtmlDOMPurify(info?.body ?? '')}</div>
                  ) : (
                    <div>
                      <Player url={info?.url ?? ''} width={playerWidth} height={350} controls={true} loop={true} light={true}></Player>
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
