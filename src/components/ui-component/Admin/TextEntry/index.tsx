import { TextField } from '@mui/material';
import { useTranslations } from 'next-intl';

const TextEntry = ({
  label,
  value,
  editing,
  namespace = 'Admin',
  setData,
  className
}: {
  label: string;
  value: number | string | null;
  namespace?: string;
  editing?: boolean;
  setData?: (val: string) => void;
  className?: string;
}) => {
  const t = useTranslations(namespace);

  return (
    <div className={`flex w-full ${className ?? ''}`}>
      <span className="mr-2 font-bold">{t(label)}:</span>
      {editing ? (
        <>
          <TextField value={value} onChange={(ev) => setData?.(ev.target.value)} label={t(label)} />
        </>
      ) : (
        <div style={{ wordBreak: 'break-all' }}>{value}</div>
      )}
    </div>
  );
};

export default TextEntry;
