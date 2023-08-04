import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '../ui-component/NotAuthorized';
import { api } from '@/utils/api';
import { List, ListItem, ListItemText } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPencil, faEye } from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'next/router';
import { useTranslations } from 'next-intl';
import Button from '../ui-component/Button';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';

const ListNotification = ({ checkPermission }: WithPermissionProps) => {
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
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <>
          <div className="justify-first flex w-2/3">
            <h1 className="mt-7 w-2/3">{t('notifications')}</h1>
          </div>
          <Button
            label={t('create_notification')}
            onClick={() => {
              void router.push('/admin/config/notifications/create');
            }}
          />
          <div className="flex w-4/6 flex-row bg-white px-5 pb-10 shadow shadow-gray-400">

            <List className="w-full">
              {notifications?.map((not) => {
                return (
                  <ListItem
                    key={not.id}
                    secondaryAction={
                      <>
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
                      </>
                    }
                  >
                    <ListItemText>
                      {not.name} ({not.code})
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

export default withPermission(ListNotification);
