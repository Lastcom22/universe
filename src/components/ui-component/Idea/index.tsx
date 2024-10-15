/* eslint-disable @typescript-eslint/no-misused-promises */
import type {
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
  UserDetails,
  Cities,
  Bag,
  Tags,
  Room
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
import AuthorizedToVote from '@/utils/IdeasActions/AuthorizedToVote';
import { stripHtml } from '@/pages/admin/ideas';

export type IdeaView = Idea & {
  authors: (User & { details?: UserDetails | null })[];
  createdBy: User & { details?: (UserDetails & { cities?: Cities | null }) | null };
  contributor?: (User & { details?: UserDetails | null })[];
  category: Category;
  attachments?: AttachmentIdea[];
  status?: LifeCycle;
  bag?: Bag | null;
  Room?: Room | null;
  comments?: Comment[];
  AbuseReport?: (AbuseReport & { Complaints: Complaints[] })[];
  tags?: IdeaTag[];
  managedSimilar?: managedSimilarIdeas & { user: User }[];
  userInteractions?: IdeaToUser[];
  ideaToContest?: (IdeaToContest & { contest?: Contest & { contestInfo: ContestToLanguage[] } })[];
  valueExtraField?: (ValueExtraField & { ideaExtraField?: IdeaExtraField | null })[];
  lifeCycleHistoric?: (LifeCycleHistoric & { user: User & { details?: UserDetails | null }; status: LifeCycle })[];
  mainIdea?: (IdeasDuplicate & { duplicateIdea: Idea })[];
  duplicateIdea?: (IdeasDuplicate & { mainIdea: Idea })[];
};

export type LifeCycleGroupView = LifeCycleGroup & {
  lifeCycle: LifeCycle[];
};

export type IdeaToUserView = IdeaToUser;

export interface IdeaProps {
  idea: IdeaView & {
    tag: Tags | null;
  };
  ideaToUser?: IdeaToUser;
  numComments?: number;
  winner?: boolean;
  fullWidth?: boolean;
  settings?: EdgeConfig;
  featured?: boolean;
}

const langDefault = env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE;

const IdeaComponent = ({ idea, settings, winner, fullWidth, featured, sendNotifications }: IdeaProps & WithNotificationProps) => {
  const langUser = useUserLanguage();
  const t = useTranslations('IdeaComponent');
  const [possibleTranslation, setPossibleTranslation] = useState(false);
  const [translations, setTranslations] = useState<string>(stripHtml(idea?.title ?? ''));
  const [isLoadingTranslations, setIsLoadingTranslations] = useState(false);
  const [isTranslations, setIsTranslations] = useState(false);
  const [descTranslations, setDescTranslations] = useState<string>(stripHtml(idea?.description ?? ''));

  const LangUser = langUser[1] || langDefault;

  //config
  const configTranslations = settings?.features_activation.google_translations === 'true';
  const ALLOW_AUTOVOTES = settings?.votes.allow_autovotes === 'true';

  useMemo(() => {
    if (configTranslations) {
      const dataTranslations = googleTranslations(stripHtml(idea?.title ?? ''));
      dataTranslations
        .then((r) => {
          if (r.detectedLanguage !== LangUser.toLocaleLowerCase()) {
            setPossibleTranslation(true);
          }
        })
        .catch((err) => console.log(err));
    }
  }, [LangUser, idea?.title, configTranslations]);

  const { data } = useSession();
  const user = data?.user;
  const voteIdea = api.ideaToUser.addVote.useMutation();
  const ideaInteraction = idea.userInteractions?.find((interaction) => interaction.userId === user?.id);

  const [voted, setVoted] = useState(ideaInteraction?.hasVoted ?? false);

  if (!idea) {
    return null;
  }

  const doVote = () => {
    if (user) {
      voteIdea
        .mutateAsync({
          id: idea.id
        })
        .then((val) => {
          sendNotifications();
          return val;
        })
        .then(() => {
          setVoted(true);
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };

  const colorCard = idea.category.color;

  const ideaCreatedByCurrentUser = idea.createdById === user?.id;

  const voteAllow = ideaCreatedByCurrentUser ? ALLOW_AUTOVOTES : true;

  const AuthorizedvoteIdea = AuthorizedToVote({ idea: idea, user: { id: user?.id }, hasVoted: voted, AUTOVOTES: voteAllow });

  const asynTranslations = async () => {
    try {
      setIsLoadingTranslations(true);

      const translate = async (text: string) => {
        const result = await googleTranslations(text, LangUser.toLocaleLowerCase());
        return result.translatedText;
      };

      const titleTranslations = await translate(stripHtml(idea?.title ?? ''));
      const descriptionTranslations = await translate(stripHtml(idea?.description ?? ''));

      setTranslations(titleTranslations);
      setDescTranslations(descriptionTranslations);

      setIsTranslations(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingTranslations(false);
    }
  };

  const keywords = ['ganadora', 'ganador'];
  const isIdeaWinner = keywords.some((keyword) => idea.tag?.name.toLowerCase().includes(keyword.toLowerCase()));

  return (
    <>
      {fullWidth && (
        <div className="rounded-lg border bg-white shadow-md hover:shadow-lg" style={{ borderColor: isIdeaWinner ? idea.tag?.color : '' }}>
          <Link href={`/ideas/${idea?.id ?? ''}/view`}>
            <div className="grid grid-cols-2 gap-4 ">
              <div className="relative h-60 overflow-hidden ">
                <div>
                  <div className="justify-items-end px-2 py-2 text-white" style={{ background: colorCard }}>
                    <div className="flex justify-between">
                      <FontAwesomeIcon icon={faStar as IconProp} className="pl-2" size="lg" />
                      <IdeaStatisticsBar color={isIdeaWinner ? idea.tag?.color ?? '#000000' : colorCard} idea={idea} size="xs" />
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
                <HTMLEllipsis
                  unsafeHTML={descTranslations}
                  maxLine={2}
                  ellipsis="..."
                  basedOn="letters"
                  className="quill-content pt-10 text-sm"
                />
                {isIdeaWinner && (
                  <div className="my-5">
                    <span
                      className={`label-text-xs rounded border p-1 font-bold`}
                      style={{ borderColor: idea.tag?.color ?? '', color: idea.tag?.color }}
                    >
                      <FontAwesomeIcon icon={faTrophy as IconProp} className="mr-2 text-yellow-400" />
                      {idea.tag?.name ?? ''}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </Link>
          <div className="absolute -m-9 ml-4">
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
                  name={NameUser(idea.createdBy, settings)}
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
            {AuthorizedvoteIdea.message && user && (
              <div className="flex- none flex items-center border-l align-middle">
                <Tooltip title={AuthorizedvoteIdea.message}>
                  <ButtonCircle
                    ideaCardClass="bg-transparent text-secondary hover:bg-secondary hover:text-white"
                    ideaViewClass={false}
                    onlyOnceClick={false}
                    classActive={`${voted ? `hover:cursor-no-drop text-white` : ''} ${
                      !AuthorizedvoteIdea.Authorized ? 'hover:cursor-no-drop' : ''
                    }`}
                    icon={faThumbsUp as IconProp}
                    active={!AuthorizedvoteIdea.Authorized}
                    onClick={!AuthorizedvoteIdea.Authorized ? doVote : undefined}
                  />
                </Tooltip>
              </div>
            )}
          </div>
        </div>
      )}
      {!fullWidth && (
        <div
          className={`${isIdeaWinner ? 'overflow-hidden' : ''} rounded-lg border hover:shadow-xl`}
          style={{ borderColor: isIdeaWinner ? idea.tag?.color : '' }}
        >
          <Link href={`/ideas/${idea?.id ?? ''}/view`}>
            <div
              style={{ background: !winner ? colorCard : '' }}
              className={`${
                winner || featured ? 'flex flex-row justify-between bg-violet-900 px-1 py-1' : 'justify-items-end px-1 py-1'
              } rounded-t  text-white`}
            >
              {winner && (
                <div className="flex items-center text-yellow-400">
                  <FontAwesomeIcon icon={faTrophy as IconProp} className="pl-2" />
                </div>
              )}
              {featured && (
                <div className="flex items-center">
                  <FontAwesomeIcon icon={faStar as IconProp} className="pl-2" size="lg" />
                </div>
              )}
              <IdeaStatisticsBar color={isIdeaWinner ? idea.tag?.color ?? '#000000' : colorCard} idea={idea} size="xs" />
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
                className={`mb-2 max-h-28 text-xl ${isTranslations ? 'font-thin italic' : ''}`}
              />
              <HTMLEllipsis
                unsafeHTML={descTranslations}
                maxLine={isIdeaWinner ? 3 : 7}
                ellipsis="..."
                basedOn="letters"
                className={`${isTranslations ? 'font-thin italic' : ''} quill-content text-sm`}
              />
              {isIdeaWinner && (
                <div className="my-5">
                  <span
                    className={`label-text-xs rounded border p-1 font-bold`}
                    style={{ borderColor: idea.tag?.color ?? '', color: idea.tag?.color }}
                  >
                    <FontAwesomeIcon icon={faTrophy as IconProp} className="mr-2 text-yellow-400" />
                    {idea.tag?.name ?? ''}
                  </span>
                </div>
              )}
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

          <div className="h-18 flex flex-row rounded-b border-t border-t-neutral-300 bg-neutral-100">
            <div className="flex w-2/5 flex-none flex-row items-center p-2">
              {idea.authors.length === 1 ? (
                <NameWithInitial
                  image={idea.createdBy?.details?.image ?? idea.createdBy?.image}
                  name={NameUser(idea.createdBy, settings)}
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
                    isCard={true}
                  />
                )}
              </div>
            )}
            {AuthorizedvoteIdea.message && user && (
              <Tooltip title={t(AuthorizedvoteIdea.message)}>
                <div className="flex- none flex items-center border-l align-middle">
                  <ButtonCircle
                    ideaCardClass="bg-transparent text-secondary hover:bg-secondary hover:text-white"
                    ideaViewClass={false}
                    onlyOnceClick={false}
                    classActive={`${voted ? `hover:cursor-no-drop bg-secondaryDark text-white` : ''} ${
                      !AuthorizedvoteIdea.Authorized ? 'hover:cursor-no-drop' : ''
                    }`}
                    icon={faThumbsUp as IconProp}
                    active={!AuthorizedvoteIdea.Authorized}
                    onClick={AuthorizedvoteIdea.Authorized ? doVote : undefined}
                  />
                </div>
              </Tooltip>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default withNotification(IdeaComponent);
