import { Avatar } from '@mui/material';
import { useTranslations } from 'next-intl';

const AvatarEntry = ({ label, value, namespace = 'AdminUsers' }: { label: string; namespace?: string; value: string | null }) => {
  const t = useTranslations(namespace);

  return (
    <div className="flex w-full">
      <span className="mr-2 align-middle font-bold">{t(label)}:</span>
      <Avatar src={value ?? ''} />
    </div>
  );
};
export default AvatarEntry;
