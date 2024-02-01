import { DataGridPremium, useGridApiRef, type GridColDef, useKeepGroupedColumnsHidden } from '@mui/x-data-grid-premium';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';

const Sibling_accounts = () => {
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      pinnedColumns: {
        left: ['__check__']
      }
    }
  });
  const localeText = LangDataGrid();

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Name',
      width: 100
    },
    {
      field: 'url',
      headerName: 'URL',
      width: 100
    },
    {
      field: 'credentials',
      headerName: 'With credentials?',
      width: 200
    },
    {
      field: 'token',
      headerName: 'With token?',
      width: 220
    },
    {
      field: 'profiles',
      headerName: 'Show remote profiles?',
      width: 250
    },
    {
      field: 'link',
      headerName: 'Show link?',
      width: 220
    }
  ];
  return (
    <div className="w-full">
      <h1>Sibling Accounts for Comunidad de Innovación</h1>
      <button
        className="focus:shadow-outline mt-8 rounded bg-green-500 px-4 py-2 font-bold text-white hover:bg-green-700 focus:outline-none"
        type="button"
      >
        New sibling Accounts
      </button>

      <div className="mt-8 h-full min-h-fit w-full bg-white" style={{ height: 500 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={[]}
          columns={columns}
          initialState={initialState}
          pagination
          rowCount={0}
          localeText={localeText}
          columnVisibilityModel={{
            state: false
          }}
          components={{ Toolbar: Toolbar }}
        />
      </div>
    </div>
  );
};

export default Sibling_accounts;
