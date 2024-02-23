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
import { Tooltip } from '@mui/material';
import ButtonCircle from '../ButtonCircle';
import { api } from '@/utils/api';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import withNotification, { type WithNotificationProps } from '@/hof/withNotification';
import NameWithInitialAuthors from '../ImageTextComp/AuthorsMax';
import { type EdgeConfig } from '@/types/edge_config';

export type IdeaView = Idea & {
  ideaInfo: IdeaToLanguage[];
  authors: (User & { details?: UserDetails | null })[];
  createdBy: User & { details?: UserDetails | null };
  contributor?: User[];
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

const IdeaComponent = ({ idea, settings, winner, fullWidth, sendNotifications }: IdeaProps & WithNotificationProps) => {
  const router = useRouter();

  const ALLOW_AUTOVOTES = settings?.votes.allow_autovotes === 'true';


  const { data } = useSession();
  const user = data?.user;
  const voteIdea = api.ideaToUser.addVote.useMutation();
  const ideaInteraction = idea.userInteractions?.find((interaction) => interaction.userId === user?.id);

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
          router.reload();
        })
        .catch((err) => {
          console.log(err);
        });
    }
  };

  const colorCard = idea.category.color;

  const ideaInfo = idea.ideaInfo.find((x) => x.languageId === idea.languageId) || idea.ideaInfo[0];


  const ideaCreatedByCurrentUser = idea.createdById === user?.id;

  const voteAllow = ideaCreatedByCurrentUser ? ALLOW_AUTOVOTES : true;

  return (
    <>
      {fullWidth && (
        <div className="rounded-lg border shadow-md hover:shadow-lg">
          <Link href={`/ideas/${idea?.id ?? ''}/view`}>
            <div className="grid grid-cols-2 gap-4 ">
              <div className="relative h-60 overflow-hidden">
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
              <div className="pr-3">
                <p className="pt-3 text-xs">{idea.category.name}</p>
                <h3 className="pt-4">{ideaInfo?.title}</h3>
                <HTMLEllipsis unsafeHTML={ideaInfo?.description} maxLine={2} ellipsis="..." basedOn="letters" className="pt-10 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-3 border-t-2 bg-slate-50">
              <div className="w-4/5 p-2">
                {idea.authors.length === 1 ? (
                  <NameWithInitial
                    image={idea.createdBy?.details?.image ?? idea.createdBy?.image}
                    name={idea.createdBy?.name || ''}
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
                  <Tooltip title="Votar idea">
                    <ButtonCircle
                      ideaCardClass="bg-transparent text-secondary hover:bg-secondary hover:text-white"
                      ideaViewClass={false}
                      onlyOnceClick={false}
                      icon={faThumbsUp as IconProp}
                      active={ideaInteraction?.hasVoted}
                      onClick={!ideaInteraction?.hasVoted ? doVote : undefined}
                    />
                  </Tooltip>
                </div>
              )}
            </div>
          </Link>
        </div>
      )}
      {!fullWidth && (
        <div className="rounded-lg border hover:shadow-md">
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
            unsafeHTML={ideaInfo?.title}
            maxLine={3}
            ellipsis="..."
            basedOn="letters"
            className="h-28 max-h-28 text-xl"
          />
              <HTMLEllipsis unsafeHTML={ideaInfo?.description} maxLine={5} ellipsis="..." basedOn="letters" className="text-sm" />
            </div>
          </Link>

          <div className="bg-background h-18 flex flex-row rounded-b border-t">
            <div className="flex w-2/5 flex-none flex-row items-center p-2">
              {idea.authors.length === 1 ? (
                <NameWithInitial
                  image={idea.createdBy?.details?.image ?? idea.createdBy?.image}
                  name={idea.createdBy?.name || ''}
                  withInitialSize="w-auto"
                  classSize="w-8 h-8 pt-1"
                  classNameForName="label-text-xs pl-1 w-24 truncate ..."
                />
              ) : (
                <NameWithInitialAuthors authors={idea.authors} />
              )}
            </div>
            {user && (
              <div className="flex w-2/4 flex-col border-l">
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
              <div className="flex- none flex items-center border-l align-middle">
                <Tooltip title={ideaInteraction?.hasVoted ? '' : 'Votar idea'}>
                  <div>
                    <ButtonCircle
                      ideaCardClass="bg-transparent text-secondary hover:bg-secondary hover:text-white"
                      ideaViewClass={false}
                      classActive={`${ideaInteraction?.hasVoted ? 'hover:cursor-no-drop' : ''}`}
                      onlyOnceClick={false}
                      icon={faThumbsUp as IconProp}
                      active={ideaInteraction?.hasVoted}
                      onClick={!ideaInteraction?.hasVoted ? doVote : undefined}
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
