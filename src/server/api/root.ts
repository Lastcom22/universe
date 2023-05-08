import { createTRPCRouter } from "@/server/api/trpc";
import { exampleRouter } from "@/server/api/routers/example";
import { usersRouter } from './routers/users';
import { ideasRouter } from "./routers/ideas";
import { lifeCycleGroupRouter } from "./routers/lifeCycleGroup";
import { ideaToUserRouter } from "./routers/ideaToUser";
import { commentRouter } from './routers/comments';
import { categoryRouter } from "./routers/category"
import { languageRouter } from "./routers/language"
import { tagRouter } from "./routers/tag"
import { ideaSubscriptionRouter } from "./routers/ideaSubscription"
import { contestRouter } from "./routers/contest"
import { roomRouter } from "./routers/room"
import { roleRouter } from "./routers/role";
import { permissionRouter } from "./routers/permission";
/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */

export const appRouter = createTRPCRouter({
  example: exampleRouter,
  users: usersRouter,
  ideas: ideasRouter,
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
  permission: permissionRouter
});

// export type definition of API
export type AppRouter = typeof appRouter;
