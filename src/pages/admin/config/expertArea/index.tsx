import Toolbar from '@/components/ui-component/Table/Toolbar';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { getUserLocaleMessages } from '@/utils/messages';
import {
  DataGridPremium,
  type GridColDef,
  useGridApiRef,
  useKeepGroupedColumnsHidden,
  GridActionsCellItem
} from '@mui/x-data-grid-premium';
import type { ExpertForm } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useRouter } from 'next/router';
import { type ReactElement } from 'react';
import Admin from '..';

const ExpertAreaConfig = ({ forms }: { forms: ExpertForm[] }) => {
  const apiRef = useGridApiRef();
  const router = useRouter();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      columns: {
        orderedFields: ['__check__', 'id']
      },
      pinnedColumns: {
        left: ['__check__', 'id']
      }
    }
  });

  const redirect = (url: string) => () => {
    router.push(url).catch((err) => {
      console.error(err);
    });
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 200, filterable: false, pinnable: true },
    { field: 'name', headerName: 'Name', width: 200, pinnable: true },
    { field: 'type', headerName: 'Type', width: 200, pinnable: true },
    { field: 'active', headerName: 'Active', width: 200, type: 'boolean' },
    {
      field: 'actions',
      type: 'actions',
      getActions: (params) => [
        <GridActionsCellItem showInMenu key={'edit'} label="Edit" onClick={redirect(`/admin/config/expertArea/${params.id}/edit`)} />
      ]
    }
  ];

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={forms ?? []}
          columns={columns}
          initialState={initialState}
          pagination
          checkboxSelection
          columnVisibilityModel={{
            state: false
          }}
          components={{ Toolbar: Toolbar }}
        />
      </div>
    </>
  );
};

export default ExpertAreaConfig;
ExpertAreaConfig.messages = ['AdminConfig', ...Admin.messages, ...Layout.messages];
ExpertAreaConfig.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, ExpertAreaConfig.messages);

  const forms = await prisma.expertForm.findMany();

  return {
    props: {
      messages,
      forms
    }
  };
}
