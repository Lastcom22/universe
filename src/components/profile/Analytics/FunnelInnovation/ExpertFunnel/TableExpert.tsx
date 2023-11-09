import { api } from '@/utils/api';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import { DataGridPremium, useKeepGroupedColumnsHidden, type GridColDef, type GridValueGetterParams } from '@mui/x-data-grid-premium';
import { type Cities } from '@prisma/client';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import { useTranslations } from 'next-intl';


const TableExperts = () => {
  const t = useTranslations('Analytics.FunnelInnovation');

  const cities = api.cities.getAll.useQuery();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {}
  });
  const name = t('tabName');
  const Area =t('tabArea');
  const ideas = t('tabIdeas')
  const evolved = t('tabEvolved');
  const ideasEvaluated = t('tabIdeasEvaluated');
  const activity = t('activity');

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: name,
      width: 200,
      valueGetter(params: GridValueGetterParams<Cities>) {
        return `${params.row.name ?? ''}`;
      }
    },
    { field: 'country', headerName: Area, width: 250 },
    { field: 'latitude', headerName: evolved, width: 190 },
    { field: 'longitude', headerName: ideas, width: 160 },
    { field: 'lonitude', headerName: ideasEvaluated, width: 160  },
    { field: 'actions', headerName: activity, width: 160  }
  ];
  const rows = cities.data;

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white mt-9" style={{ height: 800 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={rows ?? []}
          loading={cities.isLoading}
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
