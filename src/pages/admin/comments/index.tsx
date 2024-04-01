/* eslint-disable @typescript-eslint/no-unsafe-return */
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { api } from '@/utils/api';
import {
  DataGridPremium,
  type GridColDef,
  useKeepGroupedColumnsHidden,
  GridActionsCellItem,
  GridToolbarContainer,
  GridToolbar,
  type GridRowSelectionModel
} from '@mui/x-data-grid-premium';
import { getUserLocaleMessages } from '@/utils/messages';
import { type GetServerSidePropsContext } from 'next';
import { useState, type ReactElement } from 'react';
import Admin from '..';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import type { Comment, Idea, IdeaToLanguage, User, UserDetails } from '@prisma/client';
import Link from 'next/link';
import { type IdeaView } from '@/components/ui-component/Idea';
import { prisma } from '@/server/db';
import { useRouter } from 'next/router';
import FormDialogDelete from '@/components/ui-component/ModalsMassActions/ModalDelete';
import { convertRowIdsToStrings } from '../ideas';
import LangDataGrid from '@/utils/lang-datagrid/langDataGrid';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import { useTranslations } from 'next-intl';

type FullComment = Comment & {
  user: User & { details: UserDetails; createdAt: number; updatedAt: number };
  idea: Idea & { ideaInfo: IdeaToLanguage[]; createdAt: number; updatedAt: number };
};

const AdminComments = ({ comments }: { comments: FullComment[] }) => {
  const apiRef = useGridApiRef();
  const deleteFn = api.comment.delete.useMutation();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const localeText = LangDataGrid();
  const t = useTranslations('AdminComments')

  const id = router.query.id;

  const filterdata = id ? comments.filter((comm) => comm.id === id) : comments;

  const [idRows, setIdRows] = useState<string[]>([]);

  const initialState = useKeepGroupedColumnsHidden({
    apiRef,
    initialState: {
      columns: {
        orderedFields: ['createdAt']
      },
      pinnedColumns: {
        left: ['__check__']
      }
    }
  });

  const doDelete = (commentId: string, ideaId: string) => {
    setLoading(true);
    deleteFn
      .mutateAsync({ commentId, ideaId })
      .then(() => {
        router.reload();
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const columns: GridColDef<FullComment>[] = [
    { field: 'id', headerName: 'ID', width: 200, pinnable: true },
    { field: 'body', headerName: t('Comment'), width: 200 },
    {
      field: 'idea',
      headerName: t('idea'),
      width: 200,
      renderCell(params) {
        const idea = params.row;
        return (
          <Link href={`/ideas/${idea.id}/view`} className={'hover:text-secondary'}>
            {params.value}
          </Link>
        );
      },
      valueGetter(params) {
        const idea = params.value as IdeaView;
        const ideaInfo = idea.ideaInfo.find((x) => x.languageId === idea.languageId) || idea.ideaInfo[0];
        return ideaInfo?.title;
        
      }
    },
    {
      field: 'user',
      headerName: t('user'),
      width: 200,
      valueGetter(params) {
        const user = params.value as User;
        return user.email;
      }
    },
    {
      field: 'isContribution',
      headerName: t('isContribution'),
      type: 'boolean',
      valueGetter(params) {
        const Contribution = params.value as string;
        return Contribution;
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: t('actions'),
      getActions: (params) => {
        return [
          <GridActionsCellItem
            showInMenu
            key={'delete'}
            label={t("Delete")}
            onClick={() => {
              doDelete(params.id as string, params.row.idea.id);
            }}
          />
        ];
      }
    }
  ];

  const CustomToolbar = () => {
    return (
      <GridToolbarContainer>
        <GridToolbar />
        <div>
          <FormDialogDelete idsSelect={idRows} type="COMM" />
        </div>
      </GridToolbarContainer>
    );
  };

  const handleGetSelectedIds = (selectionModel: GridRowSelectionModel) => {
    setIdRows(convertRowIdsToStrings(selectionModel));
  };

  return (
    <>
      <div className=" h-[700px] min-h-fit w-full bg-white sm:h-[500px]">
        <DataGridPremium
          apiRef={apiRef}
          localeText={localeText}
          rows={filterdata}
          columns={columns}
          initialState={initialState}
          pagination
          loading={loading}
          checkboxSelection
          onRowSelectionModelChange={handleGetSelectedIds}
          componentsProps={{
            filterPanel: { sx: { maxWidth: "90vw" } }
          }}
          components={{ Toolbar: CustomToolbar }}
        />
      </div>
    </>
  );
};

export default AdminComments;
AdminComments.messages = ['AdminComments', 'modalDeleteMass', ...Admin.messages, ...Layout.messages];
AdminComments.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage='comments' variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminComments.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);

  const comments = await prisma.comment.findMany({
    where: {
      active: true,
      type: 'IDEA'
    },
    include: {
      idea: {
        include: {
          ideaInfo: true
        }
      },
      user: {
        include: {
          details: true
        }
      }
    }
  });

  return {
    props: {
      messages,
      setting,
      comments: comments.map((c) => ({
        ...c,
        createdAt: c.createdAt.getTime(),
        user: {
          ...c.user,
          createdAt: c.user.createdAt.getTime(),
          updatedAt: c.user.updatedAt.getTime(),
          emailVerified: c.user.emailVerified?.getTime() ?? null,
          passwordUpdatedAt: c.user.passwordUpdatedAt?.getTime() ?? null
        },
        idea: {
          ...c.idea,
          createdAt: c.idea.createdAt.getTime(),
          updatedAt: c.idea.updatedAt.getTime()
        }
      }))
    }
  };
}
