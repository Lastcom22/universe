import React from 'react';

type CircleWithNumberProps = {
  backgroundColor: string;
  number: number;
  text: string;
};

const CircleWithNumber: React.FC<CircleWithNumberProps> = ({
  backgroundColor,
  number,
  text,
}) => {
  const circleStyle: React.CSSProperties = {
    width: '100px', 
    height: '100px',
    backgroundColor,
    borderRadius: '50%', 
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ffff',
  };

  return (
    <>
    <div style={circleStyle}>
      <div style={{ fontSize: '24px' }}>{number}</div>
      <div>{text}</div>
    </div>
    </>
  );
};

export default CircleWithNumber;
