import { api } from '@/utils/api';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef, type GridValueGetterParams } from '@mui/x-data-grid-premium';
import type { Category, ExpertAnswer, Idea, IdeaLog, LifeCycle, LifeCycleGroup, User } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { useTranslations } from 'next-intl';
import { FormatRelativeDate } from '@/utils/dates/newDateFormat';

type PropsAnalytic = {
  rawDateStar?: string;
  rawDateEnd?: string;
};

type UserExper = User & {
  categories: (Category & {
    ideas: (Idea & {
      status: LifeCycle & { LifeCycleGroup: LifeCycleGroup };
      revisions: ExpertAnswer[];
    })[];
  })[];
  ideaLogs: IdeaLog[]
};

const TableExperts = ({ rawDateStar, rawDateEnd }: PropsAnalytic) => {
  const t = useTranslations('Analytics.FunnelInnovation');

  const { data, isLoading } = api.users.userExpertAnalytics.useQuery({
    gte: rawDateStar,
    lte: rawDateEnd
  });
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const name = t('tabName');
  const Area = t('tabArea');
  const ideas = t('tabIdeas');
  const evolved = t('tabEvolved');
  const ideasEvaluated = t('tabIdeasEvaluated');
  const activity = t('activity');

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: name,
      width: 200,
      valueGetter(params: GridValueGetterParams<User>) {
        return `${params.row.name ?? ''}`;
      }
    },
    {
      field: 'ExpertArea',
      headerName: Area,
      width: 250,
      valueGetter(params: GridValueGetterParams<UserExper>) {
        return `${params.row.categories.length ?? 0} ${t('categories')} `;
      }
    },
    {
      field: 'ideas',
      headerName: ideas,
      width: 160,
      valueGetter(params: GridValueGetterParams<UserExper>) {
        const ideasInArea = params.row.categories.reduce((acc, elem) => acc + elem.ideas.length, 0);
        return `${isNaN(ideasInArea) ? 0 : ideasInArea} ${t('textCircule')} `;
      }
    },
    {
      field: 'IdeasEvolved',
      headerName: evolved,
      width: 190,
      valueGetter(params: GridValueGetterParams<UserExper>) {
        const ideasEvolved = params.row.categories.map((cat) => cat.ideas.filter((idea) => idea.status.LifeCycleGroup.order > 0).length);
        const totalIdeasEvolved = ideasEvolved.reduce((acc, elem) => acc + elem, 0);
        const TotalIdeas = params.row.categories.reduce((acc, elem) => acc + elem.ideas.length, 0);

        const percentage = TotalIdeas === 0 ? 0 : (totalIdeasEvolved / TotalIdeas) * 100;

        return `${percentage.toFixed(0)}% (${isNaN(totalIdeasEvolved) ? 0 : totalIdeasEvolved})`;
      }
    },
    {
      field: 'ideasEvaluated',
      headerName: ideasEvaluated,
      width: 160,
      valueGetter(params: GridValueGetterParams<UserExper>) {
        const ideasEvaluated = params.row.categories.map((cat) => cat.ideas.filter((idea) => idea.revisions.length > 0).length);
        const totalIdeasEvaluated = ideasEvaluated.reduce((acc, elem) => acc + elem, 0);
        const TotalIdeas = params.row.categories.reduce((acc, elem) => acc + elem.ideas.length, 0);

        const percentage = TotalIdeas === 0 ? 0 : (totalIdeasEvaluated / TotalIdeas) * 100;

        return `${percentage.toFixed(0)}% (${isNaN(totalIdeasEvaluated) ? 0 : totalIdeasEvaluated})`;
      }
    },
    { field: 'Activity', headerName: activity, width: 160, 
    valueGetter(params: GridValueGetterParams<UserExper>) {
     const ideaLogs = params.row.ideaLogs.length > 0 ? params.row.ideaLogs[0]?.date : ''
     console.log(params.row)
     const formatDate = FormatRelativeDate(ideaLogs as unknown as string ?? '', t)
     return formatDate;
    }
   }
  ];
  const rows = data;

  return (
    <>
      <div className="mt-9 h-full min-h-fit w-full bg-white" style={{ height: 500 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={rows ?? []}
          loading={isLoading}
          columns={columns}
          initialState={initialState}
          pagination
          components={{ Toolbar: Toolbar }}
        />
      </div>
    </>
  );
};

export default TableExperts;
