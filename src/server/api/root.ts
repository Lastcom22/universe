import { createTRPCRouter } from "@/server/api/trpc";
import { exampleRouter } from "@/server/api/routers/example";
import { usersRouter } from './routers/users';
import { ideasRouter } from "./routers/ideas";
import { lifeCycleRouter } from "./routers/lifeCycle";
import { lifeCycleHistoricRouter } from "./routers/lifeCycleHistoric";
import { lifeCycleGroupRouter } from "./routers/lifeCycleGroups";
import { ideaToUserRouter } from "./routers/ideasToUsers";
import { commentRouter } from './routers/comments';
import { categoryRouter } from "./routers/categories"
import { languageRouter } from "./routers/languages"
import { tagRouter } from "./routers/tags"
import { ideaSubscriptionRouter } from "./routers/ideaSubscriptions"
import { contestRouter } from "./routers/contests"
import { roomRouter } from "./routers/rooms"
import { roleRouter } from "./routers/roles";
import { permissionRouter } from "./routers/permissions";
import { inivitationRoomRouter } from "./routers/invitationRoom";
import { userDetailsRouter } from "./routers/userDetails";
import { ideaExtraFieldRouter } from "./routers/ideaExtraFields";
import { valueExtraFieldRouter } from "./routers/valueExtraField";
import { userExtraFieldRouter } from "./routers/userExtraFields";
import { citiesRouter } from "./routers/cities";
import { notificationRouter } from "./routers/notification";
import { notificationUserRouter } from "./routers/notificationUser";
/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  example: exampleRouter,
  users: usersRouter,
  ideas: ideasRouter,
  lifeCycle: lifeCycleRouter,
  lifeCycleHistoric: lifeCycleHistoricRouter,
  lifeCycleGroup: lifeCycleGroupRouter,
  ideaToUser: ideaToUserRouter,
  comment: commentRouter,
  category: categoryRouter,
  language: languageRouter,
  tag: tagRouter,
  ideaSubscription: ideaSubscriptionRouter,
  contest: contestRouter,
  room: roomRouter,
  role: roleRouter,
  permission: permissionRouter,
  invitationRooms: inivitationRoomRouter,
  userDetails: userDetailsRouter,
  ideaExtraField: ideaExtraFieldRouter,
  valueExtraField: valueExtraFieldRouter,
  userExtraField: userExtraFieldRouter,
  cities: citiesRouter,
  notification: notificationRouter,
  notificationUser: notificationUserRouter
});

// export type definition of API
export type AppRouter = typeof appRouter;
