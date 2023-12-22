import type { Idea, LifeCycle, LifeCycleGroup, LifeCycleHistoric } from '@prisma/client';

type ExtendedIdea = Idea & {
    lifeCycleHistoric: (LifeCycleHistoric & {
      status: LifeCycle & { LifeCycleGroup: LifeCycleGroup };
    })[];
  };
  
  const FormatIdeasDate = (
    ideas: ExtendedIdea[],
    orderA: number,
    orderB: number
  ) => {
    const ideasWithFilteredHistory = ideas
      .map((idea) => {
        const historyOrderA = idea.lifeCycleHistoric
          .filter((history) => history.status.LifeCycleGroup.order === orderA)
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
          )
          .slice(0, 1);
  
        const historyOrderB = idea.lifeCycleHistoric
          .filter((history) => history.status.LifeCycleGroup.order === orderB)
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
          )
          .slice(0, 1);
  
        if (historyOrderA.length > 0 && historyOrderB.length > 0) {
          return {
            idea,
            historyOrderA,
            historyOrderB,
          };
        }
  
        return null;
      })
      .filter((result) => result !== null) as {
        idea: ExtendedIdea;
        historyOrderA: LifeCycleHistoric[];
        historyOrderB: LifeCycleHistoric[];
      }[];
  
    return ideasWithFilteredHistory;
  };
  
  
  export default FormatIdeasDate;
  