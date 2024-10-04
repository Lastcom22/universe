import { createTRPCRouter } from '@/server/api/trpc';
import { usersRouter } from './routers/users';
import { ideasRouter } from './routers/ideas';
import { lifeCycleRouter } from './routers/lifeCycle';
import { rankingRouter } from './routers/ranking';
import { lifeCycleHistoricRouter } from './routers/lifeCycleHistoric';
import { lifeCycleGroupRouter } from './routers/lifeCycleGroups';
import { ideaToUserRouter } from './routers/ideasToUsers';
import { commentRouter } from './routers/comments';
import { categoryRouter } from './routers/categories';
import { coutriesRouter } from './routers/countries';
import { languageRouter } from './routers/languages';
import { tagRouter } from './routers/tags';
import { IdeaTagRouter } from './routers/ideaTags';
import { tagToIdeaRouter } from './routers/tagsToIdea';
import { followsRouter } from './routers/follows';
import { ideaSubscriptionRouter } from './routers/ideaSubscriptions';
import { contestRouter } from './routers/contests';
import { roomRouter } from './routers/rooms';
import { CarrouselRouter } from './routers/carrousel';
import { roleRouter } from './routers/roles';
import { permissionRouter } from './routers/permissions';
import { pageRouter } from './routers/pages';
import { inivitationRoomRouter } from './routers/invitationRoom';
import { userDetailsRouter } from './routers/userDetails';
import { ideaExtraFieldRouter } from './routers/ideaExtraFields';
import { valueExtraFieldRouter } from './routers/valueExtraField';
import { userExtraFieldRouter } from './routers/userExtraFields';
import { cmsMenuItemRouter } from './routers/cmsMenuItem';
import { revisionRouter } from './routers/revisions';
import { citiesRouter } from './routers/cities';
import { karmaRouter } from './routers/karma';
import { userToKarmaRouter } from './routers/userToKarma';
import { notificationRouter } from './routers/notification';
import { notificationUserRouter } from './routers/notificationUser';
import { SimilarityRelationshipRouter } from './routers/SimilarityRelationship';
import { DuplicateIdeasRouter } from './routers/duplicateIdeas';
import { CardWidget } from './routers/cardWidget';
import { historicVotedRouters } from './routers/historicVoted';
import { expertFormQuestion } from './routers/expertFormQuestion';
import { abuseReportTypeRouter } from './routers/abuseReportTypes';
import { abuseReportRouter } from './routers/abuseReport';
import { bagsRouter } from './routers/bags';
import { analyticsCSV } from './routers/analytics';
/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  users: usersRouter,
  ideas: ideasRouter,
  lifeCycle: lifeCycleRouter,
  lifeCycleHistoric: lifeCycleHistoricRouter,
  lifeCycleGroup: lifeCycleGroupRouter,
  ideaToUser: ideaToUserRouter,
  comment: commentRouter,
  historicVoted: historicVotedRouters,
  category: categoryRouter,
  language: languageRouter,
  tag: tagRouter,
  analytics: analyticsCSV,
  SimilarityRelationship: SimilarityRelationshipRouter,
  duplicateIdea: DuplicateIdeasRouter,
  ideaSubscription: ideaSubscriptionRouter,
  contest: contestRouter,
  room: roomRouter,
  bag: bagsRouter,
  role: roleRouter,
  permission: permissionRouter,
  pages: pageRouter,
  countries: coutriesRouter,
  userDetails: userDetailsRouter,
  tagToIdea: tagToIdeaRouter,
  ideaExtraField: ideaExtraFieldRouter,
  valueExtraField: valueExtraFieldRouter,
  userExtraField: userExtraFieldRouter,
  cmsMenuItem: cmsMenuItemRouter,
  revision: revisionRouter,
  invitationRooms: inivitationRoomRouter,
  cities: citiesRouter,
  ideaTags: IdeaTagRouter,
  follows: followsRouter,
  cardWidget: CardWidget,
  ranking: rankingRouter,
  carrousel: CarrouselRouter,
  karma: karmaRouter,
  userToKarma: userToKarmaRouter,
  notification: notificationRouter,
  notificationUser: notificationUserRouter,
  expertFormField: expertFormQuestion,
  abuseReportType: abuseReportTypeRouter,
  abuseReport: abuseReportRouter
});

// export type definition of API
export type AppRouter = typeof appRouter;
