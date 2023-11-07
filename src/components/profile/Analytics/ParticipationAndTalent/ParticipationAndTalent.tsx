/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prefer-const */
import React from 'react';
import { Divider } from '@mui/material';
import CardGeneral from '@/components/ui-component/CardAnalyticsGeneral';
import { Chart as ChartJS, registerables } from 'chart.js';
import { PolarArea, Doughnut } from 'react-chartjs-2';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import TalentIndividual from './TalentIndividual';
import Collaboration from './Collaboration';
import { useTranslations } from 'next-intl';

const ParticipationAndTalent = () => {
  const t = useTranslations('Analytics.ParticipationAndTalentConten');

  ChartJS.register(...registerables);

  const centerTextPlugin = {
    id: 'centerText',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    beforeDraw: (chart: { width: any; height: any; ctx: any }) => {
      const width = chart.width;
      const height = chart.height;
      const ctx = chart.ctx;
      ctx.restore();
      // Definir el tamaño de la fuente para el texto grande
      const fontSizeBig = (height / 120).toFixed(2);
      ctx.font = fontSizeBig + 'em sans-serif';
      ctx.textBaseline = 'middle';
      // Definir el texto grande y su posición
      const textBig = '75%'; // El texto que quieres mostrar
      const textXBig = Math.round((width - ctx.measureText(textBig).width) / 2);
      const textYBig = height / 2 - 20; // Restar un poco para dejar espacio al texto pequeño
      // Dibujar el texto grande
      ctx.fillText(textBig, textXBig, textYBig);
      // Definir el tamaño de la fuente para el texto pequeño
      const fontSizeSmall = (height / 250).toFixed(2);
      ctx.font = fontSizeSmall + 'em sans-serif';
      // Definir el texto pequeño y su posición
      const textSmall = '0/9'; // El texto que quieres mostrar
      const textXSmall = Math.round((width - ctx.measureText(textSmall).width) / 2);
      const textYSmall = height / 2 + 10; // Sumar un poco para dejar espacio al texto grande
      // Dibujar el texto pequeño
      ctx.fillText(textSmall, textXSmall, textYSmall);
      ctx.save();
    }
  };
  const optionDonnut = {
    cutout: '92%',
    plugins: {
      legend: {
        display: false
      }
    }
  };
  const options = {
    responsive: true,
    scales: {
      y: {
        display: false
      }
    }
  };
  const dataDonut = {
    labels: ['users', 'none'],
    datasets: [
      {
        data: [70, 30],
        backgroundColor: ['rgb(231,87,44)', 'rgb(204,204,204)'],
        borderWidth: 2
      }
    ]
  };

  const data = {
    labels: [ t('CreativeCapacity'), t('Thoughts'), t('PotentialUtility')],
    datasets: [
      {
        label: t('CreativeCapacity'),
        data: [5, 0, 0],
        fill: true,
        backgroundColor: ['rgb(228,166,166, 0.4)', 'rgb(182,209,171, 0.4)', 'rgb(162,185,231, 0.2)'],
        borderColor: 'rgb(228,166,166)'
      },
      {
        label: t('Thoughts'),
        data: [0, 0, 0],
        fill: true,
        backgroundColor: 'rgb(182,209,171, 0.2)',
        borderColor: 'rgb(182,209,171)'
      },
      {
        label: t('PotentialUtility'),
        data: [0, 0, 5],
        fill: true,
        backgroundColor: 'rgb(162,185,231, 0.2)',
        borderColor: 'rgb(162,185,231)'
      }
    ]
  };
  return (
    <div>
      <div className="my-9 grid grid-cols-1 gap-4 md:grid-cols-1 lg:grid-cols-2">
        <CardGeneral
          counter={0}
          tooltip={t('tooltiCard1')}
          icon={true}
          info={t('infoCard1')}
          title={t('titleCard1')}
        />
        <CardGeneral
          counter={2}
          info={t('infoCard2')}
          link="/"
          textLink={t('textCrad2')}
          title={t('titleCard2')}
        />
      </div>

      <Divider />

      <div className="my-9">
        <div className="flex items-center justify-between">
          <h3>{t('CommunityTalent')}</h3>
          <div className="flex w-2/4 space-x-4">
            <SelectWithTitle
              label={t('Departament')}
              required={false}
              onChange={(val) => console.log('Seleccionado:', val)}
              className="flex-grow rounded-md border-2 focus:outline-none"
              id="Department-select"
              options={[]}
            />
            <SelectWithTitle
              label={t('city')}
              required={false}
              onChange={(val) => console.log('Seleccionado:', val)}
              className="flex-grow rounded-md border-2 focus:outline-none"
              id="City-select"
              options={[]}
            />
          </div>
        </div>
        <div>
          <h5>{t('IndependentTimePeriod')}</h5>
          <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div className="h-[auto] w-full md:w-[400px] lg:w-[300px]">
              <PolarArea options={options} data={data} />
              <div className="text-center">
                <h5 className="font-thin">{t('Creativity')}</h5>
              </div>
              <div className="mt-3 border border-gray-300 p-2 text-xs">
               {t('textInfo')}
              </div>
            </div>
            <div className="h-[auto] w-full md:w-[400px] lg:w-[300px]">
              <PolarArea options={options} data={data} />
              <div className="text-center">
                <h5 className="font-thin">{t('Collaboration')}</h5>
              </div>
              <div className="mt-3 border border-gray-300 p-2 text-xs">
                {t('textInfoColaboration')}
              </div>
            </div>
            <div className="h-[auto] w-full md:w-[400px] lg:w-[300px]">
              <PolarArea options={options} data={data} />
              <div className="text-center">
                <h5 className="font-thin">{t('Entrepreneurship')}</h5>
              </div>
              <div className="mt-3 border border-gray-300 p-2 text-xs">
                {t('textinfoEntrepre')}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Divider />
      <h3 className='mt-9'>{t('Engagement')}</h3>
      <div className="my-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-lg border border-gray-300 p-9">
          <Doughnut options={optionDonnut} data={dataDonut} plugins={[centerTextPlugin]} />
          <h4 className='text-gray-500 my-3 text-center'>{t('UserEngagement')}</h4>
        </div>

        <div className="rounded-lg border border-gray-300 p-9">
          <Doughnut options={optionDonnut} data={dataDonut} plugins={[centerTextPlugin]} />
          <h4 className='text-gray-500 my-3 text-center'>{t('donnut2')}</h4>
        </div>

        <div className="rounded-lg border border-gray-300 p-9">
          <Doughnut options={optionDonnut} data={dataDonut} plugins={[centerTextPlugin]} />
          <h4 className='text-gray-500 my-3 text-center'>{t('donnut3')}</h4>
        </div>
      </div>
      <Divider />
      <div className='my-9'>
        <TalentIndividual />
      </div>
      <Divider className='my-9' />
      <div>
      <Collaboration />
      </div>
    </div>
  );
};

export default ParticipationAndTalent;
