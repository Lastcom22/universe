import { Checkbox } from '@mui/material';
import { useTranslations } from 'next-intl';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';

const CheckboxEntry = ({
  label,
  namespace = 'Admin',
  value,
  editing,
  setData,
  className
}: {
  label: string;
  value: boolean | null;
  namespace?: string;
  editing?: boolean;
  setData?: (val: boolean) => void;
  className?: string;
}) => {
  const t = useTranslations(namespace);

  return (
    <div className={`flex w-full ${className ?? ''}`}>
      <span className="mr-2">{t(label)}:</span>
      {editing ? (
        <>
          <Checkbox checked={value ?? false} onChange={(_, checked) => setData?.(checked ?? false)} />
        </>
      ) : (
        <span>{value ? <CheckIcon /> : <CloseIcon />}</span>
      )}
    </div>
  );
};

export default CheckboxEntry;
