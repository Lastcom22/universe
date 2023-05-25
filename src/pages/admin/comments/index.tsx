import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import { DataGridPremium, type GridColDef, useKeepGroupedColumnsHidden } from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import Admin from '..';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import Toolbar from '@/components/ui-component/Table/Toolbar';
import type { User } from '@prisma/client';
import Link from 'next/link';
import { type IdeaView } from '@/components/ui-component/Idea';

const AdminComments = () => {
  const comments = api.comment.getAll.useQuery();
  const apiRef = useGridApiRef();
  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      columns: {
        orderedFields: ['createdAt']
      },
      pinnedColumns: {
        left: ['__check__', 'id']
      }
    }
  });

  
  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 200, filterable: false, pinnable: true },
    { field: 'body', headerName: 'Comment', width: 200 },
    { field: 'idea', headerName: 'Idea', width: 200, renderCell(params) {
      const idea = (params.formattedValue as IdeaView)
      const ideaInfo = idea.ideaInfo.find(x=>x.languageId===idea.languageId) || idea.ideaInfo[0]
		return <Link href={`/ideas/${idea.id}/view`} className={'text-secondary'}>{ideaInfo?.title}</Link>
	},},
	{ field: 'user', headerName: 'Creador del comentario', width: 200, renderCell(params) {
		const user = params.formattedValue as User
		return <>{user.email}</>
	}},
	{ field: 'isContribution', headerName: 'Contribution', renderCell(params) {
		return params.formattedValue ? "Si" : "No"
	},}
  ];
  const rows = comments.data;

  return (
    <>
      <div className="h-full min-h-fit w-full bg-white" style={{ height: 800 }}>
        <DataGridPremium
          apiRef={apiRef}
          rows={rows ?? []}
          loading={comments.isLoading}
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

export default AdminComments;
AdminComments.messages = ['AdminComments', ...Admin.messages, ...Layout.messages];
AdminComments.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminComments.messages);

  return {
    props: {
      messages
    }
  };
}
