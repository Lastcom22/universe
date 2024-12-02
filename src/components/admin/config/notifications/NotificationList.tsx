import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';
import { List, ListItem, ListItemText } from '@mui/material';

import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { api } from '@/utils/api';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import NotAuthorized from '@/components/ui-component/NotAuthorized';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPencil, faEye } from '@fortawesome/free-solid-svg-icons';

const NotificationList = ({ checkPermission }: WithPermissionProps) => {
  const t = useTranslations('Notification');
  const router = useRouter();

  const isAllowed = checkPermission('view_notification');
  const isAllowedToUpdate = checkPermission('update_notification');
  const { data: notifications } = api.notification.getAll.useQuery();

  const changeView = (id: string, view: string) => {
    void router.push(`/admin/config/notifications/${id}/${view}`);
  };

  return (
    <>
      {isAllowed === false && <NotAuthorized />}
      {isAllowed && (
        <>
          <div className="justify-first flex w-2/3">
            <h1 className="mt-7 w-2/3">{t('notifications')}</h1>
          </div>
          <div className="h-full w-full rounded-xl bg-white p-10 drop-shadow-lg">
            <List className="w-full">
              {notifications?.map((not) => {
                return (
                  <ListItem
                    key={not.id}
                    secondaryAction={
                      <div className="max-sm:-mr-7">
                        {isAllowedToUpdate && (
                          <FontAwesomeIcon
                            icon={faPencil as IconProp}
                            size="xs"
                            className="px-2 hover:cursor-pointer"
                            onClick={() => changeView(not.id, 'update')}
                          />
                        )}
                        <FontAwesomeIcon
                          icon={faEye as IconProp}
                          size="xs"
                          className="px-2 hover:cursor-pointer"
                          onClick={() => changeView(not.id, 'view')}
                        />
                      </div>
                    }
                  >
                    <ListItemText>
                      <div style={{ wordBreak: 'break-all' }} className={`${!not.active ? 'text-red-500' : ''}`}>
                        {' '}
                        {not.name} ({not.code})
                      </div>
                    </ListItemText>
                  </ListItem>
                );
              })}
            </List>
          </div>
        </>
      )}
    </>
  );
};

export default withPermission(NotificationList);
