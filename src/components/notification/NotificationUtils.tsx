export type NotificationLanguageInputInfo = {
    languageId: string;
    info: {
      defaultText: string | undefined;
      defaultEmailText: string | undefined;
      defaultSubject: string | undefined;
      defaultLink: string | undefined;
    };
  };