/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { type ideaQualityOfIdeas } from "@/components/profile/Analytics/qualityOfIdeas/ViewQualityOfIdeas";
import { type FullField } from "@/components/ui-component/Admin/ExpertArea/RevisionModal";
import type { Comment, ExpertAnswer, User } from "@prisma/client";
import { FormatEvaluationsTech } from '@/utils/formatEvalations/evaluationsAnalytics';
import type { CategorizedData, GroupedData } from "@/components/profile/Analytics/qualityOfIdeas/SectionEvaluationViability";


type Item = { id: number; Plazo: string; beneficio: string; coste: string };

export const FormatDataSectionViability = ({ideas}: {ideas: ideaQualityOfIdeas[]})  => {

    const viabilidad = () => {
        return ideas
          .map((idea) => {
            const { viabilityAverage, FormatFromUserViabilityAverage } = FormatEvaluationsTech(idea) as unknown as {
              viabilityAverage: number;
              FormatFromUserViabilityAverage: (ExpertAnswer & {
                expertField: FullField;
                user: User;
                comment: Comment;
              })[][];
            };
    
            if (!isNaN(viabilityAverage)) {
              return {
                viabilityAverage,
                FormatFromUser: FormatFromUserViabilityAverage[0]
              };
            }
          })
          .filter((ide) => ide);
      };


      const categorizedData: CategorizedData = viabilidad().reduce(
        (acc, item) => {
          const expertFields = item?.FormatFromUser;
    
          if (!expertFields) return acc;
    
          expertFields.forEach((field) => {
            const category = field.expertField?.questions?.name;
            const name = field.expertField?.name;
            const id = field.ideaId;
    
            if (category.includes('Beneficio') && name && id) {
              if (!acc.beneficio.has(id)) {
                acc.beneficio.set(id, { id, beneficio: name });
              }
            } else if (category.includes('Coste') && name && id) {
              if (!acc.coste.has(id)) {
                acc.coste.set(id, { id, coste: name });
              }
            } else if (category.includes('Plazo') && name && id) {
              if (!acc.plazo.has(id)) {
                acc.plazo.set(id, { id, plazo: name });
              }
            }
          });
    
          return acc;
        },
        { beneficio: new Map(), coste: new Map(), plazo: new Map() }
      );


       // Formar el arreglo final
  const formattedData = Array.from(categorizedData.beneficio).map(([id, beneficioObj]) => {
    const costeObj = categorizedData.coste.get(id);
    const plazoObj = categorizedData.plazo.get(id);

    return {
      id,
      beneficio: beneficioObj.beneficio ?? 'No disponible',
      coste: costeObj?.coste ?? 'No disponible',
      Plazo: plazoObj?.plazo ?? 'No disponible'
    };
  });

  const groupedData = formattedData.reduce((groups: GroupedData, item: Item) => {
    const key = `${item.Plazo}_${item.beneficio}_${item.coste}`;

    if (!groups[key]) {
      groups[key] = {
        data: [],
        count: 0
      };
    }

    if (groups[key]) {
      groups[key]!.data.push(item);
      groups[key]!.count++;
    }

    return groups;
  }, {} as GroupedData);


  return groupedData
}