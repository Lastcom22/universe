import { api } from '@/utils/api';
import { Checkbox, Tooltip } from '@mui/material';
import CircleOutlinedIcon from '@mui/icons-material/CircleOutlined';
import CircleIcon from '@mui/icons-material/Circle';
import { type NotificationUser } from '@prisma/client';
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router';
import parse from 'html-react-parser';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

const WidgetNotificationList = ({ notifications, callback }: { notifications: NotificationUser[]; callback: () => void }) => {
  const t = useTranslations('Header');
  const router = useRouter();
  const [readNotifications, setReadNotifications] = useState<string[]>([]);
  const [hoveredNotification, setHoveredNotification] = useState<string | null>(null);

  useEffect(() => {
    const readNotIds = notifications.filter((not) => not.sent).map((not) => not.id);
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

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>, id: string) => {
    if (event.target.checked) {
      setReadNotifications((prev) => [...prev, id]);
    } else {
      setReadNotifications((prev) => prev.filter((notificationId) => notificationId !== id));
    }
  };

  const markAsSeen = api.notificationUser.markAsSeen.useMutation();

  return (
    <div>
      <div className="max-h-96 overflow-y-auto space-y-2">
        {notifications.map((not) => {
          const isChecked = readNotifications.includes(not.id);

          return (
            <div key={not.id} className={`flex items-center ${isChecked ? 'bg-blue-100' : ''} rounded-md `} onMouseEnter={() => setHoveredNotification(not.id)} onMouseLeave={() => setHoveredNotification(null)}>
              {hoveredNotification === not.id && (
                <Tooltip title={isChecked ? t("WidgetListNotification.TooltipRead") : t("WidgetListNotification.TooltipUnRead")} arrow placement="left-start">
                  <Checkbox checked={isChecked} icon={<CircleOutlinedIcon />} checkedIcon={<CircleIcon />} sx={{ '& .MuiSvgIcon-root': { fontSize: 13, color: 'black' } }} onChange={(e) => handleCheckboxChange(e, not.id)} />
                </Tooltip>
              )}
              <div onClick={() => goToNotificationObject({ id: not.id, link: not.link })} className="py-2 px-3 text-xs">
                {parse(not.text)}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between mt-4">
        <Link className="text-sm text-secondary cursor-pointer" href="/notifications">
          {t("WidgetListNotification.see_all")}
        </Link>
        <button className="text-sm text-secondary cursor-pointer" onClick={() => setReadNotifications([])}>
          {t("WidgetListNotification.read_all")}
        </button>
      </div>
    </div>
  );
};

export default WidgetNotificationList;
