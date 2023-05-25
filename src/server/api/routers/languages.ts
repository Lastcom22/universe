import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const languageRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.language.findMany();
  }),
  getId: protectedProcedure.input(z.object({ abbreviation: z.string() })).query(({ ctx, input }) => {
    return ctx.prisma.language.findUniqueOrThrow({ where: { abbreviation: input.abbreviation } }).then((val) => val.id);
  })
});
