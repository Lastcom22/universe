import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const tagToIdeaRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.ideaTag.findMany();
  }),

  getAllWithIdeas: protectedProcedure.input(
    z
      .object({
        gte: z.string().optional(),
        lte: z.string().optional()
      })
      .optional()
  ).query(async ({ ctx, input }) => {
    const ideasWithTag = await ctx.prisma.ideaTag.findMany({
      include: {
        ideas: {
          where: {
            createdAt: {
              gte: input?.gte,
              lte: input?.lte
            }
          },
          include: {
            comments: true,
            HistoricVoted: true
          }
        }
      }
    });
  
  const ideasToTags = ideasWithTag.sort((a, b) => b.ideas.length - a.ideas.length);
  const top10IdeasWithTag = ideasToTags.slice(0, 10);

  const ideasWithSortedVoted = ideasWithTag.map((tag) => {
    const sortedIdeas = tag.ideas.filter((idea)=> idea.HistoricVoted.length > 0).sort((ideaA, ideaB) => {
      const votesA = ideaA.HistoricVoted.length;
      const votesB = ideaB.HistoricVoted.length;
      return votesB - votesA;
    });
  
    return {
      ...tag,
      ideas: sortedIdeas,
      totalVoted: sortedIdeas.reduce((acc, elem)=> acc + elem.HistoricVoted.length, 0)
    };
  });

  const ideasWithSortedComments = ideasWithTag.map((tag) => {
    const sortedIdeas = tag.ideas.filter((idea)=> idea.comments.length > 0).sort((ideaA, ideaB) => {
      const commentsA = ideaA.comments.length;
      const commentsB = ideaB.comments.length;
      return commentsB - commentsA;
    });
  
    return {
      ...tag,
      ideas: sortedIdeas,
      totalComments: sortedIdeas.reduce((acc, elem)=> acc + elem.comments.length, 0)
    };
  });


  const top10IdeasToTagsVoted = ideasWithSortedVoted.filter((tags)=> tags.ideas.length > 0).slice(0, 10)

  const top10IdeasToTagsComments = ideasWithSortedComments.filter((tags)=> tags.ideas.length > 0).slice(0, 10)
  
    return {
      top10IdeasWithTag,
      top10IdeasToTagsVoted,
      top10IdeasToTagsComments
    };
  }),
});
  