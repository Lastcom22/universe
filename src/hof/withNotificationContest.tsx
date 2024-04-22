export interface WithNotificationContestProps {
  createNotificationsContest: () => void;
}

const withNotificationCreateContest = <P extends object>(
  WrappedComponent: React.ComponentType<P>
): React.FC<Omit<P, 'createNotificationsContest'>> => {
  const Component = ({ ...props }: Omit<P, 'createNotificationsContest'>) => {
    const createNotificationsContest = () => {
      fetch('/api/notificationContest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      })
        .then(() =>
          fetch('/api/notificationCron', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json'
            }
          })
        )
        .catch((err) => console.log(err));
    };

    return <WrappedComponent {...(props as P)} createNotificationsContest={createNotificationsContest} />;
  };
  Component.displayName = 'withNotification';
  return Component;
};

export default withNotificationCreateContest;
