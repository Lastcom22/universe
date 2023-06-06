import { NotificationCode, Prisma } from '@prisma/client';
import { getLogger } from '../logging/logUtils';

const replace = (text: string, changes: { initial?: string; final?: string }[]) => {
    return changes.reduce((acc, elem) => acc.replaceAll(elem.initial ?? '', elem.final ?? ''), (text ?? ''));
};

const replaceNotificationInfo = ({
    objectId,
    objectName,
    defaultText,
    defaultEmailText,
    defaultSubject,
    defaultLink
  }: {
    objectId?: string;
    objectName?: string;
    defaultText: string;
    defaultEmailText: string;
    defaultSubject: string;
    defaultLink: string;
  }) => {
    return [defaultText ?? '', defaultEmailText ?? '', defaultSubject ?? '', defaultLink ?? ''].map((text) =>
      replace(text, [
        { initial: '%id', final: objectId },
        { initial: '%title', final: objectName }
      ])
    );
  };

export type FilterUsers = {
    email?: { in: string[] };
    categories?: { none: Record<string, never> };
    OR?: [
      {ideas?: {some?: {id?: string, ideaToContest?: {some?: {contestId?: string}}}, roomId?: string}},
      {createdByIdea?: {some?: {id?: string, ideaToContest?: {some?: {contestId?: string}}}, roomId?: string}}
    ]
  };

const createNotification = 
({
    tx, 
    notificationCodes, 
    languageId,
    objectId,
    objectName,
    sendingDate
}: {
    tx: Prisma.TransactionClient, 
    notificationCodes: NotificationCode[], 
    languageId: string,
    objectId: string,
    objectName: string,
    sendingDate?: Date
}) => {

    const returnValue = notificationCodes.map(async (code)=>{
        const sendDateDefault = new Date()
        sendDateDefault.setMinutes(sendDateDefault.getMinutes()-10);

        const notification = await tx.notification.findUnique({where: {code: code}, include: {users: true, info: true}})
        const userQuery = replace(JSON.stringify(notification?.userQuery), [
            { initial: '%id', final: objectId },
            { initial: '"%emails"', final: notification?.users.map((u) => {return `"${u.email ?? ''}"`}).join(",")}
          ]);
        const users = await tx.user.findMany({where: JSON.parse(userQuery.length > 0 ? userQuery : "{}") as unknown as FilterUsers})
        const notInfo = notification?.info.find(x=>x.languageId===languageId) ?? notification?.info[0]
        
        if(!notification || users.length === 0) {
            return
        }

        const [text, textEmail, subject, link] = replaceNotificationInfo({
            objectId,
            objectName,
            defaultText: notInfo?.defaultText ?? '',
            defaultEmailText: notInfo?.defaultEmailText ?? '',
            defaultSubject: notInfo?.defaultSubject ?? '',
            defaultLink: notInfo?.defaultLink ?? ''
          });

        return tx.notificationUser.createMany({
            data: users.map(u=>{return {
                emailSubject: subject ?? '',
                link: link ?? '',
                emailText: textEmail ?? '',
                text: text ?? '',
                notificationId: notification.id,
                userId: u.id,
                seen: false,
                sent: false,
                sendingDate: sendingDate ?? sendDateDefault
            }})
        })

    })
    return Promise.all(returnValue)
};

export default createNotification;
