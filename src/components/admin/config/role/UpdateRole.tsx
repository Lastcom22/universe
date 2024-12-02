/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { useState, type SyntheticEvent, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { api } from '@/utils/api';
import { Button } from '@mui/material';
import { useRouter } from 'next/router';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import withSnackbar, { type WithSnackbarProps } from '@/hoc/withSnackbar';
import { type AutocompleteRenderInputParams, TextField } from '@mui/material';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import ButtonCircle from '@/components/ui-component/ButtonCircle';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import NotAuthorized from '@/components/ui-component/NotAuthorized';

const UpdateRole = ({ toggleToast, checkPermission }: WithSnackbarProps & WithPermissionProps) => {
  const t = useTranslations('UpdateRole');
  const router = useRouter();

  const roleId = router.query.id as string;

  const { data: dataRole } = api.role.get.useQuery({ id: roleId });
  const updateRoleMutation = api.role.update.useMutation();
  const { data: permissionData, isLoading } = api.permission.getAll.useQuery();
  const { data: usersData } = api.users.getAll.useQuery();

  const getUsersOfRoles = useMemo(() => {
    return (
      dataRole?.users.map((user) => {
        return { id: user.id, label: user.email ?? '' };
      }) ?? ([] as AutocompleteInput[])
    );
  }, [dataRole]);

  const getPermissionsOfRoles = useMemo(() => {
    return dataRole?.permissions.map((permission) => {
      return { id: permission.id, label: permission.name };
    });
  }, [dataRole]);

  const permissionOptions = useMemo(() => {
    const permissions = isLoading ? [] : permissionData?.[0];
    return (
      permissions?.map((permission) => {
        return { id: permission.id, label: permission.name };
      }) ?? []
    );
  }, [permissionData, isLoading]);

  const arrayUsers = useMemo(() => {
    return (
      usersData?.[0].map((option) => {
        return { id: option.id, label: option.email ?? '' };
      }) ?? ([] as AutocompleteInput[])
    );
  }, [usersData]);

  const [autoCompleteValuePermissions, setAutoCompleteValuePermissions] = useState<AutocompleteInput[]>(
    getPermissionsOfRoles ?? ([] as AutocompleteInput[])
  );
  const [toAddPermission, setToAddPermission] = useState<AutocompleteInput[]>([]);
  const [deletedPermission, setDeletedPermission] = useState<AutocompleteInput[]>([]);
  const [autoCompleteValueUser, setAutoCompleteValueUser] = useState<AutocompleteInput[]>(getUsersOfRoles ?? ([] as AutocompleteInput[]));
  const [toAddUsers, setToAddUsers] = useState<AutocompleteInput[]>([]);
  const [deletedUsers, setDeletedUsers] = useState<AutocompleteInput[]>([]);

  const [loading, setLoading] = useState(false);

  const deletePermission = useCallback((val: AutocompleteInput) => {
    setDeletedPermission((prev) => [...prev, val]);
    setAutoCompleteValuePermissions((autoCompleteValuePermission) =>
      autoCompleteValuePermission.filter((filterPermission) => val.id !== filterPermission.id)
    );
  }, []);

  const addPermission = useCallback((val: AutocompleteInput | AutocompleteInput[]) => {
    const newPermision = !Array.isArray(val) ? [val] : val;
    setToAddPermission(newPermision);
    setAutoCompleteValuePermissions(newPermision);
  }, []);

  const deleteUser = useCallback((val: AutocompleteInput) => {
    setDeletedUsers((prev) => [...prev, val]);
    setAutoCompleteValueUser((autoCompleteValueTag) => autoCompleteValueTag.filter((filterUsers) => val.id !== filterUsers.id));
  }, []);

  const addUser = useCallback((val: AutocompleteInput | AutocompleteInput[]) => {
    const newUser = !Array.isArray(val) ? [val] : val;
    setToAddUsers(newUser);
    setAutoCompleteValueUser(newUser);
  }, []);

  const operationsPermissions = {
    toDelete: deletedPermission,
    toAdd: toAddPermission.filter((permission) => !deletedPermission.includes(permission))
  };

  const operationsUsers = {
    toDelete: deletedUsers,
    toAdd: toAddUsers.filter((User) => !deletedUsers.includes(User))
  };

  const goToView = (id: string) => {
    void router.push(`/admin/config/roles/${id}/view`);
  };

  const updateRole = async () => {
    updateRoleMutation.reset();
    setLoading(true);
    await updateRoleMutation
      .mutateAsync({
        listToDeletePermissions: operationsPermissions.toDelete.map((perm) => perm.id),
        listToAddPermissions: operationsPermissions.toAdd.map((perm) => perm.id),
        listToDeleteUsers: operationsUsers.toDelete.map((user) => user.id),
        listToAddUsers: operationsUsers.toAdd.map((user) => user.id),
        id: roleId
      })
      .then((dataRole) => router.push(`/admin/config/roles/${dataRole.id}/view`))
      .catch((err) => {
        toggleToast(t('error_updating_role'));
        console.log(err);
      })
      .finally(() => setLoading(false));
  };

  const isAllowed = checkPermission('update_role');
  const isAllowedToView = checkPermission('view_role');

  return (
    <>
      {!isAllowed && <NotAuthorized />}
      {isAllowed && (
        <div className="w-4/6 bg-white px-5 py-5 pb-10 shadow shadow-gray-400">
          {isAllowedToView && (
            <ButtonCircle
              ideaCardClass="bg-white border border-solid border-blue-500 text-blue-500"
              active={false}
              icon={faArrowLeft as IconProp}
              onlyOnceClick={false}
              onClick={() => goToView(roleId)}
            />
          )}
          <h1 className="my-10 text-blue-500">{dataRole?.name}</h1>
          <div className="mb-2 border-b">
            <AutocompleteWithTitle
              title={t('permissions.title')}
              id="premissions-of-roles"
              value={autoCompleteValuePermissions}
              onChange={(event: SyntheticEvent, value: AutocompleteInput | AutocompleteInput[] | null) => {
                addPermission(value ?? []);
              }}
              multiple={true}
              onDelete={deletePermission}
              options={permissionOptions}
              renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('permissions.description')} />}
              containerClassName=""
              subtitle={t('permissions.subtitle')}
            />
          </div>

          <div className="mb-2 border-b">
            <AutocompleteWithTitle
              title={t('users.title')}
              id="users-of-roles"
              value={autoCompleteValueUser}
              onChange={(event: SyntheticEvent, value: AutocompleteInput | AutocompleteInput[] | null) => {
                addUser(value ?? []);
              }}
              multiple={true}
              onDelete={deleteUser}
              options={arrayUsers}
              renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('users.description')} />}
              containerClassName=""
              subtitle={t('users.subtitle')}
            />
          </div>
          <div className="flex flex-1 flex-row items-end">
            <Button
              className="btn-bo"
              onClick={() => {
                updateRole().catch((err) => console.log(err));
              }}
            >
              {t('save')}
            </Button>
          </div>
          {loading && <LoadingCircle />}
        </div>
      )}
    </>
  );
};

export default withSnackbar(withPermission(UpdateRole));
