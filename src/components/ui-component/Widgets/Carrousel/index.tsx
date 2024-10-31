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
import { type Prisma } from '@prisma/client';
import { type contentCarrousel } from '../../Admin/CMS/Carrousel/View';
import { ParceHtmlDOMPurify } from '@/utils/sanitizedHtml';
import Image from 'next/image';
import { Skeleton } from '@mui/material';

const Carrousel = ({ widget, getLanguageId }: { widget: { type: string; content: Prisma.JsonValue } } & WithLanguageProps) => {
  const widgetContent = widget.content as { ids: contentCarrousel[] };
  const ids = widgetContent.ids?.map((id) => id);
  const allIds = ids?.map((item) => item.id);
  const [playerWidth, setPlayerWidth] = useState(600);

  const { data, isLoading } = api.carrousel.getAll.useQuery({ id: allIds ?? [], visible: true });

  const languageId = getLanguageId();
  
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


  if (isLoading) {
    return (
      <div className="mx-auto mb-12 w-full max-w-6xl">
        <Skeleton variant="rectangular" width="100%" height={400} />
      </div>
    );
  }

  return (
    <div className="mx-auto mb-12 w-full max-w-6xl">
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
        style={
          {
            height: '400px',
            '--swiper-navigation-color': '#f2f1f1',
            '--swiper-pagination-color': '#f2f1f1'
          } as React.CSSProperties
        }
      >
        {data?.map((carr) => {
          const info = carr.translations.find((x) => x.langId === languageId) ?? carr.translations[0];

          return (
            <SwiperSlide key={carr.id}>
              <div
                style={{
                  background: env.NEXT_PUBLIC_TERTIARY
                }}
                className={`relative flex h-96 w-full items-center active:cursor-grab justify-${
                  carr.textAlign === 'TEXT_LEFT' ? 'start' : carr.textAlign === 'TEXT_RIGHT' ? 'end' : 'center'
                }`}
              >
                {carr.image && (
                  <Image src={carr.image} alt="Carousel Image" layout="fill" objectFit="cover" priority={true} className="z-0" />
                )}
                <div className="z-10">
                  {carr.type === 'SLIDE' ? (
                    <div className="quill-content">{ParceHtmlDOMPurify(info?.body ?? '')}</div>
                  ) : (
                    <div>
                      <Player url={info?.url ?? ''} width={playerWidth} height={350} controls={true} loop={true} light={true} />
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
