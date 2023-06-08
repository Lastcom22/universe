import { api } from "@/utils/api";
import Button from "../ui-component/Button";
import { useRouter } from "next/router";
import withPermission, { type WithPermissionProps } from "@/hof/withPermission";
import NotAuthorized from "../ui-component/NotAuthorized";
import { useTranslations } from "next-intl";
import { DataGridPremium, type GridColDef, type GridValueGetterParams, GridActionsCellItem, } from '@mui/x-data-grid-premium';
import { useGridApiRef } from '@mui/x-data-grid-premium';
import type { IdeaExtraField } from "@prisma/client";
import Toolbar from '@/components/ui-component/Table/Toolbar';

const ListIdeaExtraField = ({ ideasExtraFields, checkPermission }: { ideasExtraFields: IdeaExtraField[] } & WithPermissionProps) => {
    const t = useTranslations("CreateEditExtraFields");
    const router = useRouter();
    const apiRef = useGridApiRef();

    const goToCreateIdeaExtraField = () => {
        router.push(`/admin/config/ideaExtraFields/create`).catch((err) => console.log(err))
    }

    const removeExtra = api.ideaExtraField.delete.useMutation()

    const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

    const removeExtraField = (id: string) => {
        removeExtra.mutateAsync({
            id: id
        })
            .then(() => router.reload())
            .catch((err) => console.log(err))
    }

    const redirect = (url: string) => () => {
        router.push(url).catch((err) => {
            console.error(err);
        });
    };

    const columns: GridColDef<IdeaExtraField>[] = [
        { field: 'id', headerName: 'ID', width: 240 },
        {
            field: 'title',
            headerName: 'Title',
            valueGetter(params: GridValueGetterParams<IdeaExtraField>) {
                return `${params.row.title ?? ''}`;
            }
        },
        {
            field: 'createdAt',
            headerName: 'Created At',
            valueGetter(params: GridValueGetterParams<IdeaExtraField>) {
                return `${formatter.format(new Date(params.row.createdAt)) ?? ''}`;
            }
        },
        {
            field: 'updatedAt',
            headerName: 'Updated At',
            valueGetter(params: GridValueGetterParams<IdeaExtraField>) {
                return `${formatter.format(new Date(params.row.updatedAt)) ?? ''}`;
            }
        },
        {
            field: 'actions',
            type: 'actions',
            headerName: 'Actions',
            getActions(params) {
                return [
                    <GridActionsCellItem showInMenu key={'view'} label={t('view')} onClick={redirect(`/admin/config/ideaExtraFields/${params.id}/view`)} />,
                    <GridActionsCellItem showInMenu key={'edit'} label={t('edit')} onClick={redirect(`/admin/config/ideaExtraFields/${params.id}/edit`)} />,
                    <GridActionsCellItem showInMenu key={'delete'} label={t('delete')} onClick={() => removeExtraField(params.row.id)} />,
                ];
            }
        },
    ]

    const isAllowed = checkPermission('view_idea_extra_field');

    return (
        <>
            {!isAllowed && <NotAuthorized />}
            {isAllowed && (
                <div className="flex h-full w-full flex-col gap-6 drop-shadow-lg">
                    <div className="flex justify-between">
                        <h1 className=" text-3xl">Idea extra fields</h1>
                        <Button classButton="text-white" label={t("create")} onClick={() => goToCreateIdeaExtraField()} />
                    </div>
                    <div className="rounded bg-white p-5" style={{height: 800}}>
                        <DataGridPremium
                            apiRef={apiRef}
                            rows={ideasExtraFields ?? []}
                            columns={columns}
                            pagination
                            checkboxSelection
                            components={{ Toolbar: Toolbar }}
                        />
                    </div>
                </div>
            )}

        </>
    )
}

export default withPermission(ListIdeaExtraField);