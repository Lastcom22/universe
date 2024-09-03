import { api } from "@/utils/api";
import { Button } from "@mui/material";
import { useRouter } from "next/router";
import withPermission, { type WithPermissionProps } from "@/hof/withPermission";
import NotAuthorized from "../ui-component/NotAuthorized";
import { useTranslations } from "next-intl";
import type { UserExtraField } from "@prisma/client";
import { DataGridPremium, GridActionsCellItem, type GridColDef, type GridValueGetterParams, useGridApiRef } from "@mui/x-data-grid-premium";
import Toolbar from "../ui-component/Table/Toolbar";
import LangDataGrid from "@/utils/lang-datagrid/langDataGrid";
import useUserLanguage from "@/hooks/useUserLanguage";
import DateTimeFormat from "@/utils/dates/DateTimeFormat";

const ListUserExtraField = ({ userExtraFields, checkPermission }: { userExtraFields: UserExtraField[] } & WithPermissionProps) => {
    const t = useTranslations("CreateEditExtraFields");
    const router = useRouter();
    const apiRef = useGridApiRef();
    const localeText = LangDataGrid();
    const langUser = useUserLanguage();

    const createUserExtraField = () => {
        router.push(`/admin/config/userExtraFields/create`).catch((err) => console.log(err))
    }

    const removeExtra = api.userExtraField.delete.useMutation()

    const removeExtraField = (id: string) => {
        if (window.confirm(t('delete'))) {
        removeExtra.mutateAsync({
            id: id
        })
            .then(() => router.push('/admin/config/userExtraFields/'))
            .catch((err) => console.log(err))
    }
    }

    const redirect = (url: string) => () => {
        router.push(url).catch((err) => {
            console.error(err);
        });
    };

    const columns: GridColDef<UserExtraField>[] = [
        { field: 'id', headerName: 'ID', width: 240 },
        {
            field: 'title',
            headerName: t('title'),
            valueGetter(params: GridValueGetterParams<UserExtraField>) {
                return `${params.row.title ?? ''}`;
            }
        },
        {
            field: 'createdAt',
            headerName: t('createdAt'),
            valueGetter(params: GridValueGetterParams<UserExtraField>) {
                return `${DateTimeFormat(new Date(params.row.createdAt), langUser[1]) ?? ''}`;
            }
        },
        {
            field: 'updatedAt',
            headerName: t('updatedAt'),
            valueGetter(params: GridValueGetterParams<UserExtraField>) {
                return `${DateTimeFormat(new Date(params.row.updatedAt), langUser[1]) ?? ''}`;
            }
        },
        {
            field: 'position',
            headerName: t('position'),
            type: 'number',
            valueGetter(params: GridValueGetterParams<UserExtraField>) {
                return params.value as number ?? 0;
            } 
        },
        {
            field: 'actions',
            type: 'actions',
            headerName: t('actions'),
            getActions(params) {
                return [
                    <GridActionsCellItem showInMenu key={'view'} label={t('view')} onClick={redirect(`/admin/config/userExtraFields/${params.id}/view`)} />,
                    <GridActionsCellItem showInMenu key={'edit'} label={t('edit')} onClick={redirect(`/admin/config/userExtraFields/${params.id}/edit`)} />,
                    <GridActionsCellItem showInMenu key={'delete'} label={t('delete')} onClick={() => removeExtraField(params.row.id)} />,
                ];
            }
        },
    ]

    const isAllowed = checkPermission('view_user_extra_fields');

    return (
        <>
            {!isAllowed && <NotAuthorized />}
            {isAllowed && (
                <div className="flex h-full w-full flex-col gap-6 drop-shadow-lg">
                    <div className="flex justify-between">
                        <h1 className=" text-3xl">Users extra fields</h1>
                        <Button className="btn-bo" onClick={() => createUserExtraField()}>{t("create")}</Button>
                    </div>
                    <div className="rounded bg-white p-5" style={{ height: 500 }}>
                        <DataGridPremium
                            apiRef={apiRef}
                            localeText={localeText}
                            rows={userExtraFields ?? []}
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

export default withPermission(ListUserExtraField);