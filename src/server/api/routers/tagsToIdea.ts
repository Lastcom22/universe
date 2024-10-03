import { createTRPCRouter, protectedProcedure } from '@/server/api/trpc';
import { z } from 'zod';

export const tagToIdeaRouter = createTRPCRouter({
  getAll: protectedProcedure.query(({ ctx }) => {
    return ctx.prisma.ideaTag.findMany();
  }),

  getAllWithIdeas: protectedProcedure
    .input(
      z
        .object({
          gte: z.string().optional(),
          lte: z.string().optional()
        })
        .optional()
    )
    .query(async ({ ctx, input }) => {
      const ideasWithTag = await ctx.prisma.ideaTag.findMany({
        select: {
          name: true,
          ideas: {
            where: {
              createdAt: {
                gte: input?.gte,
                lte: input?.lte
              }
            },
            select: {
              id: true,
              totalVotes: true,
              totalComments: true,
              comments: {
                select: {
                  id: true
                }
              },
              HistoricVoted: {
                select: {
                  id: true
                }
              }
            }
          }
        }
      });

      const ideasToTags = ideasWithTag.sort((a, b) => b.ideas.length - a.ideas.length);
      const top10IdeasWithTag = ideasToTags.slice(0, 10);

      const ideasWithSortedVoted = ideasWithTag.map((tag) => {
        const sortedIdeas = tag.ideas
          .filter((idea) => idea.totalVotes > 0)
          .sort((ideaA, ideaB) => {
            const votesA = ideaA.totalVotes;
            const votesB = ideaB.totalVotes;
            return votesB - votesA;
          });

        return {
          ...tag,
          ideas: sortedIdeas,
          totalVoted: sortedIdeas.reduce((acc, elem) => acc + elem.totalVotes, 0)
        };
      });

      const ideasWithSortedComments = ideasWithTag.map((tag) => {
        const sortedIdeas = tag.ideas
          .filter((idea) => idea.totalComments > 0)
          .sort((ideaA, ideaB) => {
            const commentsA = ideaA.totalComments;
            const commentsB = ideaB.totalComments;
            return commentsB - commentsA;
          });

        return {
          ...tag,
          ideas: sortedIdeas,
          totalComments: sortedIdeas.reduce((acc, elem) => acc + elem.totalComments, 0)
        };
      });

      const top10IdeasToTagsVoted = ideasWithSortedVoted.filter((tags) => tags.ideas.length > 0).slice(0, 10);

      const top10IdeasToTagsComments = ideasWithSortedComments.filter((tags) => tags.ideas.length > 0).slice(0, 10);

      return {
        top10IdeasWithTag,
        top10IdeasToTagsVoted,
        top10IdeasToTagsComments
      };
    })
});
