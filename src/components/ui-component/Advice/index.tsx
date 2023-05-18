import { type ReactNode } from 'react';

interface AdviceProps {
  advice: ReactNode;
  className: string;
  parentClassName: string;
}

export const Advice = ({ advice, className, parentClassName }: AdviceProps) => {
  return (
    <div
      className={`${parentClassName}`}>
      <div className={`${className}`}>{advice}</div>
    </div>
  );
};

export default Advice;
