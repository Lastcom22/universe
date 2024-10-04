type onlyIdea = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};
type LifeCycleHistoric = {
  id: string;
  createdAt: Date;
};
type LifeCycle = {
  order: number;
  name: string;
};
type LifeCycleGroup = {
  order: number;
};

type ExtendedIdea = onlyIdea & {
  lifeCycleHistoric: (LifeCycleHistoric & {
    status: LifeCycle & { LifeCycleGroup: LifeCycleGroup };
  })[];
};

const FormatIdeasDate = (ideas: ExtendedIdea[], orderA: number, orderB: number) => {
  const ideasWithFilteredHistory = ideas
    .map((idea) => {
      const historyOrderA = idea.lifeCycleHistoric
        .filter((history) => history.status.LifeCycleGroup.order === orderA)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 1);

      const historyOrderB = idea.lifeCycleHistoric
        .filter((history) => history.status.LifeCycleGroup.order === orderB)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 1);

      if (historyOrderA.length > 0 && historyOrderB.length > 0) {
        return {
          idea,
          historyOrderA,
          historyOrderB
        };
      }

      return null;
    })
    .filter((result) => result !== null) as {
    idea: ExtendedIdea;
    historyOrderA: LifeCycleHistoric[];
    historyOrderB: LifeCycleHistoric[];
  }[];

  const diffTime = ideasWithFilteredHistory.map((idea) => {
    const dateIdeaA = new Date(idea.historyOrderA[0]?.createdAt ?? '').getTime();
    const dateIdeaB = new Date(idea.historyOrderB[0]?.createdAt ?? '').getTime();
    const diffTime = Math.abs(dateIdeaA - dateIdeaB);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (dateIdeaA < dateIdeaB) {
      return diffDays;
    } else {
      return 0;
    }
  });

  const sumOfTime = diffTime.reduce((acc, elem) => acc + elem, 0);
  const averageTiime = sumOfTime / ideasWithFilteredHistory.length;

  return averageTiime;
};

export default FormatIdeasDate;
