/* eslint-disable @typescript-eslint/no-misused-promises */
import type {
  IdeaToLanguage,
  Idea,
  User,
  Category,
  LifeCycle,
  LifeCycleGroup,
  Comment,
  IdeaToUser,
  IdeaTag,
  IdeaToContest,
  ValueExtraField,
  managedSimilarIdeas,
  IdeasDuplicate,
  LifeCycleHistoric,
  AttachmentIdea,
  IdeaExtraField,
  AbuseReport,
  Complaints,
  Contest,
  ContestToLanguage,
  UserDetails
} from '@prisma/client';
import HTMLEllipsis from 'react-lines-ellipsis/lib/html';
import Image from 'next/image';
import Link from 'next/link';
import IdeaLifeCycle from '@/components/ui-component/Idea/IdeaLifeCycle';
import IdeaStatisticsBar from '@/components/ui-component/IdeaStatisticsBar';
import NameWithInitial from '@/components/ui-component/NameWithInitial';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar, faTrophy, faThumbsUp } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { CircularProgress, Tooltip } from '@mui/material';
import ButtonCircle from '../ButtonCircle';
import { api } from '@/utils/api';
import { useSession } from 'next-auth/react';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import NameWithInitialAuthors from '../ImageTextComp/AuthorsMax';
import { type EdgeConfig } from '@/types/edge_config';
import { useMemo, useState } from 'react';
import { googleTranslations } from '@/services/googleTranslateService';
import useUserLanguage from '@/hooks/useUserLanguage';
import { env } from '@/env.mjs';
import NameUser from '@/utils/formatUserName/nameFormat';
import { useTranslations } from 'next-intl';

export type IdeaView = Idea & {
  ideaInfo: IdeaToLanguage[];
  authors: (User & { details?: UserDetails | null })[];
  createdBy: User & { details?: UserDetails | null };
  contributor?: (User & {details?: UserDetails | null})[];
  category: Category;
  attachments: AttachmentIdea[];
  status?: LifeCycle;
  comments: Comment[];
  AbuseReport?: (AbuseReport & { Complaints: Complaints[] })[];
  tags: IdeaTag[];
  managedSimilar?: managedSimilarIdeas & { user: User }[];
  userInteractions: IdeaToUser[];
  ideaToContest: (IdeaToContest & { contest: Contest & { contestInfo: ContestToLanguage[] } })[];
  valueExtraField: (ValueExtraField & { ideaExtraField?: IdeaExtraField | null })[];
  lifeCycleHistoric: (LifeCycleHistoric & { user: User & { details?: UserDetails | null }; status: LifeCycle })[];
  mainIdea?: (IdeasDuplicate & { duplicateIdea: Idea & { ideaInfo: IdeaToLanguage[] } })[];
  duplicateIdea?: (IdeasDuplicate & { mainIdea: Idea & { ideaInfo: IdeaToLanguage[] } })[];
};

export type LifeCycleGroupView = LifeCycleGroup & {
  lifeCycle: LifeCycle[];
};

export type IdeaToUserView = IdeaToUser;

export interface IdeaProps {
  idea: IdeaView;
  ideaToUser?: IdeaToUser;
  numComments?: number;
  winner?: boolean;
  fullWidth?: boolean;
  settings?: EdgeConfig;
}

const langDefault = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

const IdeaComponent = ({ idea, settings, winner, fullWidth, sendNotifications }: IdeaProps & WithNotificationProps) => {
  const langUser = useUserLanguage();
  const t = useTranslations('IdeaComponent');
  const ideaInfo = idea.ideaInfo.find((x) => x.languageId === idea.languageId) || idea.ideaInfo[0];

  const [possibleTranslation, setPossibleTranslation] = useState(false);
  const [translations, setTranslations] = useState<string>(ideaInfo?.title ?? '');
  const [isLoadingTranslations, setIsLoadingTranslations] = useState(false);
  const [isTranslations, setIsTranslations] = useState(false);
  const [descTranslations, setDescTranslations] = useState<string>(ideaInfo?.description ?? '');

  const LangUser = langUser[1] || langDefault;

  //config
  const configTranslations = settings?.features_activation.google_translations === 'true';
  const ALLOW_AUTOVOTES = settings?.votes.allow_autovotes === 'true';
  const show_complete_name = settings?.login.show_complete_name_instead_of_login === 'true';
  const isRepsol = env.NEXT_PUBLIC_CONFIG_CLIENT === 'universe_repsol';


  useMemo(() => {
    if (configTranslations) {
      const dataTranslations = googleTranslations(ideaInfo?.title ?? '');
      dataTranslations
        .then((r) => {
          if (r.detectedLanguage !== LangUser.toLocaleLowerCase()) {
            setPossibleTranslation(true);
          }
        })
        .catch((err) => console.log(err));
    }
  }, [LangUser, ideaInfo?.title, configTranslations]);

  const { data } = useSession();
  const user = data?.user;
  const voteIdea = api.ideaToUser.addVote.useMutation();
  const ideaInteraction = idea.userInteractions?.find((interaction) => interaction.userId === user?.id);
  
  const [voted, setVoted] = useState(ideaInteraction?.hasVoted ?? false);

  if (!idea || !idea.ideaInfo) {
    return null;
  }

  const doVote = () => {
    if (user) {
      voteIdea
        .mutateAsync({
          id: idea.id,
          userId: user.id
        })
        .then((val) => {
          sendNotifications();
          return val;
        })
        .then(() => {
          setVoted(true)
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };

  const colorCard = idea.category.color;

  const ideaCreatedByCurrentUser = idea.createdById === user?.id;

  const voteAllow = ideaCreatedByCurrentUser ? ALLOW_AUTOVOTES : true;

  const asynTranslations = async () => {
    try {
      setIsLoadingTranslations(true);

      const translate = async (text: string) => {
        const result = await googleTranslations(text, LangUser.toLocaleLowerCase());
        return result.translatedText;
      };

      const titleTranslations = await translate(ideaInfo?.title ?? '');
      const descriptionTranslations = await translate(ideaInfo?.description ?? '');

      setTranslations(titleTranslations);
      setDescTranslations(descriptionTranslations);

      setIsTranslations(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingTranslations(false);
    }
  };

  return (
    <>
      {fullWidth && (
        <div className="rounded-lg border shadow-md hover:shadow-lg bg-white">
          <Link href={`/ideas/${idea?.id ?? ''}/view`}>
            <div className="grid grid-cols-2 gap-4 ">
              <div className="relative h-60 overflow-hidden ">
                <div>
                  <div className="justify-items-end px-2 py-2 text-white" style={{ background: colorCard }}>
                    <div className="flex justify-between">
                      <FontAwesomeIcon icon={faStar as IconProp} className="pl-2" size="lg" />
                      <IdeaStatisticsBar idea={idea} size="xs" />
                    </div>
                  </div>
                </div>
                <Image
                  alt={idea.category.name}
                  src={idea.image || idea.category.image || ''}
                  width={600}
                  height={0}
                  className="object-contain max-sm:h-full"
                />
              </div>
              <div className="pr-3 ">
                <p className="pt-3 text-xs">{idea.category.name}</p>
                <h3 className="pt-4">{translations}</h3>
                <HTMLEllipsis unsafeHTML={descTranslations} maxLine={2} ellipsis="..." basedOn="letters" className="pt-10 text-sm" />
              </div>
            </div>
            </Link>
            <div className='absolute -m-9 ml-4'>
            {possibleTranslation &&
              (isTranslations ? (
                <div className="ml-16">
                  <Image
                    src={'/assets/images/powered-by-google-translations.png'}
                    alt="error img google"
                    width={500}
                    height={500}
                    className="w-full"
                  />
                </div>
              ) : (
                <div className="m-6 mt-3 flex text-secondary hover:cursor-pointer" onClick={asynTranslations}>
                  {isLoadingTranslations && (
                    <span>
                      <CircularProgress size={15} />
                    </span>
                  )}
                  <p className="ml-3 text-xs underline">{t('translations')}</p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 border-t-2 bg-neutral-100">
              <div className="w-4/5 p-2">
                {idea.authors.length === 1 ? (
                  <NameWithInitial
                    image={idea.createdBy?.details?.image ?? idea.createdBy?.image}
                    name={NameUser(idea.createdBy, show_complete_name)}
                    withInitialSize="w-auto"
                    classSize="w-8 h-8 pt-1"
                    classNameForName="label-text-xs pl-1 w-24 truncate ..."
                  />
                ) : (
                  <NameWithInitialAuthors authors={idea.authors} />
                )}
              </div>
              {user && (
                <div className="border-l-2 sm:w-4/5 sm:pr-5">
                  {idea.status && (
                    <IdeaLifeCycle
                      currentCycle={idea.status.name}
                      image={idea.status.image ?? ''}
                      width
                      avatarSize="h-8 w-8 py-1"
                      statusSize="h-2 w-2"
                      size="sm"
                    />
                  )}
                </div>
              )}

              {idea.status?.vote && user && voteAllow && (
                <div className="flex- none flex items-center border-l align-middle">
                  <Tooltip title={voted ? t('vote') : t('voted')}>
                    <ButtonCircle
                      ideaCardClass="bg-transparent text-secondary hover:bg-secondary hover:text-white"
                      ideaViewClass={false}
                      onlyOnceClick={false}
                      classActive={`${voted ? `hover:cursor-no-drop ${isRepsol ? 'text-gray-900' : ''}` : ''}`}
                      icon={faThumbsUp as IconProp}
                      active={voted}
                      onClick={!voted ? doVote : undefined}
                    />
                  </Tooltip>
                </div>
              )}
            </div>
        </div>
      )}
      {!fullWidth && (
        <div className="rounded-lg border hover:shadow-xl">
          <Link href={`/ideas/${idea?.id ?? ''}/view`}>
            <div
              style={{ background: !winner ? colorCard : '' }}
              className={`${
                winner ? 'flex flex-row justify-between bg-violet-900 px-1 py-1' : 'justify-items-end px-1 py-1'
              } rounded-t  text-white`}
            >
              {winner && (
                <div className="flex items-center text-yellow-400">
                  <FontAwesomeIcon icon={faTrophy as IconProp} className="pl-2" />
                </div>
              )}
              <IdeaStatisticsBar idea={idea} size="xs" />
            </div>
            <div>
              <Image
                alt={idea.category.name}
                src={idea.image || idea.category.image || ''}
                width={350}
                height={300}
                className="h-52 w-full object-cover"
              />
            </div>
            <div className="h-72 bg-white px-4 pt-3">
              <p className="h-7 text-xs">{idea.category.name}</p>
              <HTMLEllipsis
                unsafeHTML={translations}
                maxLine={3}
                ellipsis="..."
                basedOn="letters"
                className={`h-28 max-h-28 text-xl ${isTranslations ? 'font-thin italic' : ''}`}
              />
              <HTMLEllipsis
                unsafeHTML={descTranslations}
                maxLine={5}
                ellipsis="..."
                basedOn="letters"
                className={`${isTranslations ? 'font-thin italic' : ''} text-sm`}
              />
            </div>
          </Link>
          <div className="absolute -mt-10 sm:ml-32">
            {possibleTranslation &&
              (isTranslations ? (
                <div className="ml-16">
                  <Image
                    src={'/assets/images/powered-by-google-translations.png'}
                    alt="error img google"
                    width={500}
                    height={500}
                    className="w-full"
                  />
                </div>
              ) : (
                <div className="m-6 mt-3 flex text-secondary hover:cursor-pointer" onClick={asynTranslations}>
                  {isLoadingTranslations && (
                    <span>
                      <CircularProgress size={15} />
                    </span>
                  )}
                  <p className="ml-3 text-xs underline">{t('translations')}</p>
                </div>
              ))}
          </div>

          <div className="bg-neutral-100 h-18 flex flex-row rounded-b border-t border-t-neutral-300">
            <div className="flex w-2/5 flex-none flex-row items-center p-2">
              {idea.authors.length === 1 ? (
                <NameWithInitial
                  image={idea.createdBy?.details?.image ?? idea.createdBy?.image}
                  name={NameUser(idea.createdBy, show_complete_name)}
                  withInitialSize="w-auto"
                  classSize="w-8 h-8 pt-1"
                  classNameForName="label-text-xs pl-1 w-24 truncate ..."
                />
              ) : (
                <NameWithInitialAuthors authors={idea.authors} />
              )}
            </div>
            {user && (
              <div className="flex w-2/4 flex-col border-l border-l-neutral-300">
                {idea?.status && (
                  <IdeaLifeCycle
                    currentCycle={idea.status.name}
                    image={idea.status.image ?? ''}
                    avatarSize="w-8 h-8 pt-1"
                    statusSize="h-2 w-2"
                    size="xs"
                  />
                )}
              </div>
            )}

            {idea.status?.vote && user && voteAllow && (
              <div className="flex items-center border-l border-l-neutral-300 align-middle ">
                <Tooltip title={voted ? t('voted') : t('vote')}>
                  <div>
                    <ButtonCircle
                      ideaCardClass="bg-transparent text-secondary hover:bg-secondary hover:text-white"
                      ideaViewClass={false}
                      classActive={`${voted ? `hover:cursor-no-drop ${isRepsol ? 'text-gray-900' : ''}` : ''}`}
                      onlyOnceClick={false}
                      icon={faThumbsUp as IconProp}
                      active={voted}
                      onClick={!voted ? doVote : undefined}
                    />
                  </div>
                </Tooltip>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default withNotification(IdeaComponent);
