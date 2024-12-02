import { api } from '@/utils/api';
import { Checkbox, Tooltip } from '@mui/material';
import CircleOutlinedIcon from '@mui/icons-material/CircleOutlined';
import CircleIcon from '@mui/icons-material/Circle';
import { type NotificationUser } from '@prisma/client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import parse from 'html-react-parser';
import { useTranslations } from 'next-intl';
import FeedbackIcon from '@mui/icons-material/Feedback';

const WidgetNotificationList = ({ notifications, callback }: { notifications: NotificationUser[]; callback: () => void }) => {
  const t = useTranslations('WidgetNotificationList');
  const router = useRouter();
  const [readNotifications, setReadNotifications] = useState<string[]>([]);
  const [hoveredNotification, setHoveredNotification] = useState<string | null>(null);

  useEffect(() => {
    const readNotIds = notifications.filter((not) => !not.seen).map((not) => not.id);
    setReadNotifications(readNotIds);
  }, [notifications]);

  const goToNotificationObject = ({ id, link }: { id: string; link: string }) => {
    router
      .push(link)
      .then(() => {
        callback();
        markAsSeen.mutateAsync({ id: id }).catch((err) => console.log(err));
      })
      .catch((err) => console.log(err));
  };

  const viewAllNotifications: () => void = () => {
    router
      .push('/notifications')
      .then(() => {
        callback();
      })
      .catch((err) => console.error(err));
  };

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>, id: string) => {
    if (event.target.checked) {
      setReadNotifications((prev) => [...prev, id]);
    } else {
      setReadNotifications((prev) => prev.filter((notificationId) => notificationId !== id));
      markAsSeen.mutateAsync({ id: id }).catch((err) => console.log(err));
    }
  };

 const handleMarkAllAsRead = () => {
  setReadNotifications([]);

  notifications
    .filter((not) => !not.seen)
    .forEach((not) => {
      markAsSeen
        .mutateAsync({ id: not.id })
        .catch((err) => console.log(err));
    });
};

  const markAsSeen = api.notificationUser.markAsSeen.useMutation();

  return (
    <div>
      {notifications.length > 0 ? (
        <div className="max-h-96 space-y-2 overflow-y-auto py-4">
          {notifications.map((not) => {
            const isChecked = readNotifications.includes(not.id);

            return (
              <button
                key={not.id}
                onClick={() => goToNotificationObject({ id: not.id, link: not.link })}
                className={`flex items-center quill-content text-start px-3 py-2 text-xs hover:text-secondary rounded-md ${isChecked ? 'bg-blue-100' : ''} `}
                onMouseEnter={() => setHoveredNotification(not.id)}
                onMouseLeave={() => setHoveredNotification(null)}
              >
                {hoveredNotification === not.id && (
                  <Tooltip title={isChecked ? t('TooltipRead') : t('TooltipUnRead')} arrow placement="left-start">
                    <Checkbox
                      checked={isChecked}
                      icon={<CircleOutlinedIcon />}
                      checkedIcon={<CircleIcon />}
                      sx={{ '& .MuiSvgIcon-root': { fontSize: 13, color: 'black' } }}
                      onChange={(e) => handleCheckboxChange(e, not.id)}
                    />
                  </Tooltip>
                )}
                  {parse(not.text)}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded p-4 text-center text-gray-600">
          <FeedbackIcon className="text-secondary" />
          <p className="text-sm">No tienes notificaciones nuevas</p>
        </div>
      )}

      <div className="my-2 flex justify-between">
        <button onClick={() => viewAllNotifications()} className="text-xs text-secondary">
          {t('see_all')}
        </button>
        {notifications.length > 0 && (
          <button className="text-xs text-secondary" onClick={handleMarkAllAsRead}>
            {t('read_all')}
          </button>
        )}
      </div>
    </div>
  );
};

export default WidgetNotificationList;
WidgetNotificationList.messages = ['WidgetNotificationList'];
