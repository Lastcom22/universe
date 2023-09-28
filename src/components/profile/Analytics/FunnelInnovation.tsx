/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Divider } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CircleWithNumber from '@/components/ui-component/CardAnalyticsGeneral/CircleInfo';
import ArrowWithText from '@/components/ui-component/CardAnalyticsGeneral/ArrowInfo';
import { Tooltip } from '@mui/material';

const FunnelInnovation = () => {
  return (
    <div>
      <h4>Resumen de actividad</h4>
      <div className="my-9 grid grid-cols-1 gap-4 md:grid-cols-1 lg:grid-cols-6">
        <div>
          <CircleWithNumber backgroundColor="#002e30" number={42} text="Ideas" />
          <h4 className="my-3 text-gray-500">Han entrado</h4>
        </div>

        <div className="mt-6">
          <ArrowWithText backgroundColor="#777777" text="468 días" />
        </div>
        <div>
          <CircleWithNumber backgroundColor="#00777c" number={42} text="Ideas" />
          <h4 className="my-3 text-gray-500">Se han refinado</h4>
        </div>

        <div className="mt-6">
          <ArrowWithText backgroundColor="#777777" text="468 días" />
        </div>
        <div>
          <CircleWithNumber backgroundColor="#00777c" number={42} text="Ideas" />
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
      <div className='my-9'>
<h3>Embudo de innovación</h3>
<div className="my-9 grid grid-cols-1 gap-4 md:grid-cols-1 lg:grid-cols-2">

<div className="w-0 h-0 border-l-[100px] border-l-transparent border-t-[150px] border-t-green-700 border-r-[100px] border-r-transparent"></div>

    <div></div>

</div>
      </div>
    </div>
  );
};

export default FunnelInnovation;
