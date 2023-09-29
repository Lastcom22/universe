/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Divider } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CircleWithNumber from '@/components/ui-component/CardAnalyticsGeneral/CircleInfo';
import ArrowWithText from '@/components/ui-component/CardAnalyticsGeneral/ArrowInfo';
import { Tooltip } from '@mui/material';
import TrapezoidDiv from '@/components/ui-component/CardAnalyticsGeneral/Funnel';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';
import { styled } from '@mui/material/styles';
import ArrowCircleDownRoundedIcon from '@mui/icons-material/ArrowCircleDownRounded';
import TableExperts from './ExpertFunnel/TableExpert';

const FunnelInnovation = () => {
  const BorderLinearProgress = styled(LinearProgress)(() => ({
    height: 20,
    borderRadius: 5,
    [`&.${linearProgressClasses.colorPrimary}`]: {
      backgroundColor: '#ececec'
    },
    [`& .${linearProgressClasses.bar}`]: {
      borderRadius: 5,
      backgroundColor: '#002e30'
    }
  }));

  return (
    <div>
      <h3>Resumen de actividad</h3>
      <div className="my-9 grid grid-cols-1 gap-4 md:grid-cols-1 lg:grid-cols-6">
        <div className="text-center">
          <div className="flex justify-center">
            <CircleWithNumber backgroundColor="#002e30" number={42} text="Ideas" />
          </div>
          <h4 className="my-3 text-gray-500">Han entrado</h4>
        </div>

        <div className="mt-6">
          <div className="mb-16 flex justify-center">
            <ArrowWithText backgroundColor="#777777" text="468 días" />
          </div>
        </div>

        <div className="text-center">
          <div className="flex justify-center">
            <CircleWithNumber backgroundColor="#00777c" number={42} text="Ideas" />
          </div>
          <h4 className="my-3 text-gray-500">Se han refinado</h4>
        </div>

        <div className="mt-6">
          <div className="mb-16 flex justify-center">
            <ArrowWithText backgroundColor="#777777" text="468 días" />
          </div>
        </div>

        <div className="text-center">
          <div className="flex justify-center">
            <CircleWithNumber backgroundColor="#00777c" number={42} text="Ideas" />
          </div>
          <h4 className="my-3 text-gray-500">Se han planificado o implantado</h4>
        </div>

        <Tooltip
          title="Tiempo promedio de las ideas desde que se comparten hasta que son planificadas o implantadas."
          placement="top-end"
          arrow
        >
          <div style={{ background: '#deded6' }} className="relative flex items-center space-x-2 rounded-lg p-2 text-black">
            <AccessTimeIcon sx={{ fontSize: '15px' }} />
            <span> Time to market: 524 días</span>
          </div>
        </Tooltip>
      </div>
      <Divider />
      <div className="my-9">
        <h3>Embudo de innovación</h3>
        <div className="my-9 grid grid-cols-1 gap-4 md:grid-cols-1 lg:grid-cols-2">
          <div className="space-y-10">
            <TrapezoidDiv day="8" width="400px" colorCircule="#002e30">
              <div>
                Etapa Inicial
                <div className="mt-0 lg:mt-6">
                  <BorderLinearProgress variant="determinate" value={50} />
                  Resivida: 1 / 1
                </div>
              </div>
            </TrapezoidDiv>
            <div>
              <Tooltip
                className="flex justify-center"
                title="Tiempo promedio en el que las ideas pasan a la siguiente etapa."
                placement="top-end"
                arrow
              >
                <div className="text-gray-400 ">
                  <ArrowCircleDownRoundedIcon />
                  <h5>0 dias</h5>
                </div>
              </Tooltip>
            </div>
            <TrapezoidDiv day="7" width="360px" height="300px" colorCircule="#00777c">
              <div>
                Etapa de refinado
                <div className="mt-0 lg:mt-6">
                  <BorderLinearProgress variant="determinate" value={20} />
                  Necesita mejorar: 1 / 1
                </div>
                <div className="mt-0 lg:mt-6">
                  <BorderLinearProgress variant="determinate" value={50} />
                  Selecionada: 1 / 1
                </div>
                <div className="mt-0 lg:mt-6">
                  <BorderLinearProgress variant="determinate" value={10} />
                  En Estudio: 1 / 1
                </div>
              </div>
            </TrapezoidDiv>
            <div>
              <Tooltip
                className="flex justify-center"
                title="Tiempo promedio en el que las ideas pasan a la siguiente etapa."
                placement="top-end"
                arrow
              >
                <div className="text-gray-400 ">
                  <ArrowCircleDownRoundedIcon />
                  <h5>0 dias</h5>
                </div>
              </Tooltip>
            </div>
            <TrapezoidDiv width="310px" height="300px" colorCircule="#00777c">
              <div>
                Etapa final
                <div className="mt-0 lg:mt-6">
                  <BorderLinearProgress variant="determinate" value={20} />
                  Pranificada: 1 / 1
                </div>
                <div className="mt-0 lg:mt-6">
                  <BorderLinearProgress variant="determinate" value={50} />
                  Implantada: 1 / 1
                </div>
                <div className="mt-0 lg:mt-6">
                  <BorderLinearProgress variant="determinate" value={10} />
                  Premiada: 1 / 1
                </div>
              </div>
            </TrapezoidDiv>
          </div>

          <div className="ml-8 mt-16 flex space-x-4">
            <div>
              <CircleWithNumber backgroundColor="#002e30" number={42} text="Ideas" />
            </div>
            <div style={{ background: '#deded6', borderRadius: '8px' }} className="h-[200px] w-[400px] p-4">
              <span>Etapa de salida</span>
              <div className="mt-0 lg:mt-6">
                <BorderLinearProgress variant="determinate" value={50} />A futuro: 1 / 1
              </div>
              <div className="mt-0 lg:mt-6">
                <BorderLinearProgress variant="determinate" value={50} />
                Archivada: 1 / 1
              </div>
            </div>
          </div>
        </div>
      </div>
      <Divider />
      <div className="my-9">
        <h3>Expertos</h3>
        <p>Revisa la actividad y carga de trabajo de los expertos.</p>
        <TableExperts />
      </div>
    </div>
  );
};

export default FunnelInnovation;
