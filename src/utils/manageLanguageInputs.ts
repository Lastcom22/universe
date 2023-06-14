/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-explicit-any */

type IdeaInfo = {
  title?: string;
  description?: string;
};
type ContestInfo = {
  title?: string;
  description?: string;
  additionalInformation?: string;
};
type RoomInfo = {
  name?: string;
  description?: string;
  publicDescription?: string;
};
type NotificationInfo = {
  text?: string;
  email?: string;
  subject?: string;
  link?: string;
};

export const manageLanguageInputs = ({
  langId,
  languageInputs,
  setLanguageInputs,
  ...rest
}: {
  langId: string;
  languageInputs: any[];
  setLanguageInputs: (elem: any) => void;
} & (IdeaInfo | ContestInfo | RoomInfo | NotificationInfo)) => {
  const langInput = languageInputs.find((lang) => lang.languageId === langId);

  if (!langInput) {
    const input = [
      ...languageInputs,
      {
        languageId: langId,
        info: {
          ...(rest.hasOwnProperty('title') ? { title: (rest as IdeaInfo | ContestInfo).title } : {}),
          ...(rest.hasOwnProperty('name') ? { name: (rest as RoomInfo).name } : {}),
          ...(rest.hasOwnProperty('description') ? { description: (rest as IdeaInfo | ContestInfo | RoomInfo).description } : {}),
          ...(rest.hasOwnProperty('publicDescription') ? { publicDescription: (rest as RoomInfo).publicDescription } : {}),
          ...(rest.hasOwnProperty('additionalInformation') ? { additionalInformation: (rest as ContestInfo).additionalInformation } : {}),
          ...(rest.hasOwnProperty('text') ? { text: (rest as NotificationInfo).text } : {}),
          ...(rest.hasOwnProperty('email') ? { email: (rest as NotificationInfo).email } : {}),
          ...(rest.hasOwnProperty('subject') ? { subject: (rest as NotificationInfo).subject } : {}),
          ...(rest.hasOwnProperty('link') ? { link: (rest as NotificationInfo).link } : {})
        }
      }
    ];
    setLanguageInputs(input);
  } else {
    const newLangInput = {
      languageId: langInput.languageId,
      info: {
        ...(rest.hasOwnProperty('title') ? { title: (rest as IdeaInfo | ContestInfo).title || langInput.info.title } : {}),
        ...(rest.hasOwnProperty('name') ? { name: (rest as RoomInfo).name || langInput.info.name } : {}),
        ...(rest.hasOwnProperty('description')
          ? { description: (rest as IdeaInfo | ContestInfo | RoomInfo).description || langInput.info.description }
          : {}),
        ...(rest.hasOwnProperty('publicDescription')
          ? { publicDescription: (rest as RoomInfo).publicDescription || langInput.info.publicDescription }
          : {}),
        ...(rest.hasOwnProperty('additionalInformation')
          ? { additionalInformation: (rest as ContestInfo).additionalInformation || langInput.info.additionalInformation }
          : {}),
        ...(rest.hasOwnProperty('text') ? { text: (rest as NotificationInfo).text || langInput.info.text } : {}),
        ...(rest.hasOwnProperty('email') ? { email: (rest as NotificationInfo).email || langInput.info.email } : {}),
        ...(rest.hasOwnProperty('subject') ? { subject: (rest as NotificationInfo).subject || langInput.info.subject } : {}),
        ...(rest.hasOwnProperty('link') ? { link: (rest as NotificationInfo).link || langInput.info.link } : {})
      }
    };
    const inputClean = languageInputs.filter((lang) => lang.languageId !== langId);
    const input = [...inputClean, newLangInput];
    setLanguageInputs(input);
  }
};
