import { Tooltip } from '@mui/material';
import { useRouter } from 'next/router';
import { api } from '@/utils/api';
import Link from 'next/link';
import ButtonCircle from '@/components/ui-component/ButtonCircle';
import { faPencil, faTrash } from '@fortawesome/free-solid-svg-icons';
import { type ContestProps } from '@/components/contest/DetailContest';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faBell } from '@fortawesome/free-regular-svg-icons';
import ModalConfirmationDelete from '../ModalConfirmationDelete';
import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

const ContestActionBar = ({ contest }: { contest: ContestProps }) => {
  const router = useRouter();
  const dialogRef = useRef();
  const t = useTranslations('Contest');

  const deleteMutation = api.contest.delete.useMutation();
  const [open, setOpen] = useState(false);

  const doDelete = () => {
    deleteMutation
      .mutateAsync({ id: contest.id })
      .then(() => router.back())
      .catch((err) => console.log(err));
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <div className="flex w-full flex-col rounded">
      <div className="flex flex-row justify-end pt-5">
      <ModalConfirmationDelete
            ref={dialogRef}
            open={open}
            closeModal={handleClose}
            onConfirm={doDelete}
            messageDialog={t('modalDelete.messageDeleteContest')}
            textButton={t('modalDelete.textButton')}
          />
      <Tooltip title="Ver Notificaciones">
          <Link href={`/contests/${contest.id}/notifications`}>
            <ButtonCircle
              ideaCardClass="bg-white text-secondary hover:shadow-2xl hover:bg-secondary hover:text-white"
              ideaViewClass={true}
              onlyOnceClick={false}
              icon={faBell as IconProp}
              active={false}
            />
          </Link>
        </Tooltip>

        <Tooltip title="Editar">
          <Link href={`/contests/${contest.id}/update`}>
            <ButtonCircle
              ideaCardClass="bg-white text-secondary hover:shadow-2xl hover:bg-secondary hover:text-white"
              ideaViewClass={true}
              onlyOnceClick={false}
              icon={faPencil as IconProp}
              active={false}
            />
          </Link>
        </Tooltip>

        <Tooltip title="Borrar" arrow>
          <div>
            <ButtonCircle
              ideaCardClass="bg-white text-secondary hover:shadow-2xl hover:bg-secondary hover:text-white"
              onlyOnceClick={false}
              ideaViewClass
              icon={faTrash as IconProp}
              active={false}
              onClick={() => setOpen(true)}
            />
          </div>
        </Tooltip>
      </div>
    </div>
  );
};

export default ContestActionBar;
