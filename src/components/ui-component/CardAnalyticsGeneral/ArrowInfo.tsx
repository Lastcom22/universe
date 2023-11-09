import React from 'react';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { Tooltip } from '@mui/material';

type ArrowWithTextProps = {
  backgroundColor: string;
  text: string;
};

const ArrowWithText: React.FC<ArrowWithTextProps> = ({
  backgroundColor,
  text,
}) => {

    const arrowStyle: React.CSSProperties = {
        borderTop: '25px solid transparent', 
        borderBottom: '25px solid transparent', 
        borderLeft: '45px solid ' + backgroundColor, 
        display: 'flex',
        position: 'absolute',
        left: "114px",
        flexDirection: 'column',

      };
      const rotationClass = "transform rotate-90 rotate-90";
      const containerStyle = `flex items-center w-[120px] h-[50px] rounded-lg text-white relative ${
        window.innerWidth < 640 ? rotationClass : ""
      }`;
 
  return (
    <Tooltip title="Tiempo promedio en el que las ideas pasan a la siguiente etapa." placement="top-end" arrow>
    <div className={containerStyle} style={{background: backgroundColor}}>
      <AccessTimeIcon sx={{ fontSize: '15px' }} className='mx-3' />
      <span> {text} </span>
      <div  style={arrowStyle} className='w-[10px] h-[50px]  rounded-lg'></div> 
    </div>
    </Tooltip>
  );
};

export default ArrowWithText;
