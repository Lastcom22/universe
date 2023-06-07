export interface WithNotification {
  sendNotifications: () => void
}

/**
 * Usage:
 * When the action is finished call sendNotifications method
 * In the mutation that is to be notificated, call util function createNotification 
 * (you will need to pass the languageId to the mutation/query), example:
 * 
 * await createNotification({
          tx: tx, 
          notificationCodes: [NotificationCode.AcceptedContributionOnIdea, NotificationCode.AddedAsAuthorOnIdea],
          languageId: language.id,
          objectId: createdRoom.id,
          objectName: createdRoom.roomInfo.find(x=>x.languageId===language.id)?.name ?? ''
        })
 */

const withNotification = <P extends object>(WrappedComponent: React.ComponentType<P>): React.FC<Omit<P, 'sendNotifications'>> => {
  const Component = ({ ...props }: Omit<P, 'sendNotifications'>) => {
    
    const sendNotifications = () => {
      fetch('/api/notificationCron', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      }).catch((err) => console.log(err));
    };

    return <WrappedComponent {...(props as P)} sendNotifications={sendNotifications} />;
  };
  Component.displayName = 'withNotification';
  return Component;
};

export default withNotification;
