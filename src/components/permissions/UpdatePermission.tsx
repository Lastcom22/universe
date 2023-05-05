import withSnackbar, { WithSnackbarProps } from '@/hoc/withSnackbar';
import { useTranslations } from 'next-intl';
import Button from '@/components/ui-component/Button';
import { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams } from '@mui/material';
import { type AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';
import { useRouter } from 'next/router';
import SelectMultipleWithTitle from '@/components/ui-component/SelectMultipleWithTitle';
import InputText from '@/components/ui-component/InputText';
import { useRef, useState, type SyntheticEvent, useCallback } from 'react';
import { api } from '@/utils/api';
import { useMemo } from 'react';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import { SelectChangeEvent } from '@mui/material';
import { TextField } from '@mui/material';
import React from 'react';
import { formatIdentification } from './UtilsPermissions';
import Loader from '../ui-component/Loader';

const UpdatePermission = ({ id, toggleToast }: { id: string } & WithSnackbarProps) => {
  const t = useTranslations('UpdatePermission');
  const router = useRouter();

  const { data: permission, isLoading } = api.permission.get.useQuery({ id: id });
  const { data: usersData } = api.users.getAll.useQuery();
  const { data: roleData } = api.role.getAll.useQuery();

  const updatePermissionMutation = api.permission.update.useMutation();

  const [loading, setLoading] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [identificationDefault, setIdentificationDefault] = useState<string>('');
  const [autoCompleteUser, setAutoCompleteUser] = useState<AutocompleteInput[]>([]);

  const [addedUsers, setAddedUsers] = useState<AutocompleteInput[]>([]);
  const [deletedUsers, setDeletedUsers] = useState<AutocompleteInput[]>([]);

  const title = useRef<HTMLInputElement>(null);
  const identification = useRef<HTMLInputElement>(null);

  useMemo(() => {
    const rolesFormatted = permission?.roles.map((x) => x.id);
    setSelectedRoles(rolesFormatted ?? []);
  }, [permission, roleData]);

  useMemo(() => {
    const usersFormatted = permission?.users.map((x) => {
      return { id: x.id, label: x.email ?? '' };
    });
    setAutoCompleteUser(usersFormatted ?? []);
  }, [permission, usersData]);

  useMemo(() => {
    setIdentificationDefault(permission?.identification ?? '');
  }, [permission]);

  const updatePermission = async () => {
    setLoading(true);
    updatePermissionMutation.reset();

    const previousRoles = permission?.roles.map((x) => x.id) ?? [];

    await updatePermissionMutation
      .mutateAsync({
        id: id,
        name: title.current?.value ?? '',
        identification: identification.current?.value ? identification.current?.value : identificationDefault,
        rolesToDelete: previousRoles.filter((role) => !selectedRoles.includes(role)) ?? [],
        rolesToAdd: selectedRoles.filter((role) => !previousRoles.includes(role)) ?? [],
        usersToDelete: deletedUsers.map((user) => user.id),
        usersToAdd: addedUsers.reduce((acc, user) => {
          return [...acc, ...(!deletedUsers.includes(user) ? [user.id] : [])];
        }, [] as string[])
      })
      .then((permission) => router.push(`/permissions/${permission.id}/view`))
      .catch((err) => {
        toggleToast(t('update_permission_error'));
        console.log(err);
      })
      .finally(() => setLoading(false));
  };

  const roles = useMemo(() => {
    return (
      roleData?.reduce((acc, role) => {
        return [...acc, { value: role.id, text: role.name }];
      }, [] as SelectInput[]) ?? []
    );
  }, [roleData]);

  const permissionUsers = useMemo(() => {
    return (
      usersData?.map((option) => {
        return { id: option.id, label: option.email ?? '' };
      }) ?? []
    );
  }, [usersData]);

  const deleteUser = useCallback((val: AutocompleteInput) => {
    setDeletedUsers((prev) => [...prev, val]);
    setAutoCompleteUser((autoCompleteValue) => autoCompleteValue.filter((filterUsers) => val.id !== filterUsers.id));
  }, []);

  const addUser = useCallback((val: AutocompleteInput | AutocompleteInput[]) => {
    const newUser = !Array.isArray(val) ? [val] : val;
    setAddedUsers(newUser);
    setAutoCompleteUser(newUser);
  }, []);

  if (isLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="w-4/6 bg-white px-5 pb-10 shadow shadow-gray-400">
        <InputText
          title={t('title.title')}
          type="text"
          required={true}
          id="update-permission-title"
          ref={title}
          className="rounded-md px-4 py-2 focus:outline-none"
          onChange={(val) => {
            setIdentificationDefault(formatIdentification(val));
          }}
          defaultValue={permission?.name}
        />
        <InputText
          title={t('identification.title')}
          type="text"
          required={true}
          id="create-permission-identification"
          className="rounded-md px-4 py-2 focus:outline-none"
          placeholder={identificationDefault}
          ref={identification}
        />
        <SelectMultipleWithTitle
          title={t('roles.title')}
          label={t('description.role')}
          required={true}
          value={selectedRoles}
          onChange={setSelectedRoles}
          id="select"
          options={roles}
        />
        <div className="mb-2">
          <AutocompleteWithTitle
            title={t('user-permission.title')}
            id="permission-users"
            required={true}
            value={autoCompleteUser}
            onChange={(event: SyntheticEvent, value: AutocompleteInput | AutocompleteInput[] | null) => {
              addUser(value ?? []);
            }}
            onDelete={deleteUser}
            multiple={true}
            options={permissionUsers}
            renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('users.description')} />}
            containerClassName=""
          />
        </div>
        <div className="flex w-full flex-1 flex-row justify-end">
          <Button
            classButton="w-56 text-white"
            label={t('save')}
            onClick={() => {
              updatePermission().catch((err) => {
                toggleToast(t('update_permission_error'));
                console.log(err);
              });
            }}
          />
        </div>
      </div>
      {loading && <LoadingCircle />}
    </>
  );
};

export default withSnackbar(UpdatePermission);
