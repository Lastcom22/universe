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
import { useRef, useState, type SyntheticEvent } from 'react';
import { api } from '@/utils/api';
import { useMemo } from 'react';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import { SelectChangeEvent } from '@mui/material';
import { TextField } from '@mui/material';
import React from 'react';

const CreatePermission = ({ toggleToast }: {} & WithSnackbarProps) => {
  const t = useTranslations('CreatePermission');
  const router = useRouter();

  const createPermissionMutation = api.permission.create.useMutation();

  const title = useRef<HTMLInputElement>(null);
  const identification = useRef<HTMLInputElement>(null);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const { data: usersData } = api.users.getAll.useQuery();

  const { data: roleData } = api.role.getAll.useQuery();
  const [loading, setLoading] = useState(false);
  const [identificationDefault, setIdentificationDefault] = useState<string>('');
  const [autoCompleteUser, setAutoCompleteUser] = useState<AutocompleteInput[]>([]);

  const roles = useMemo(() => {
    return (
      roleData?.reduce((acc, role) => {
        return [...acc, { value: role.id, text: role.name }];
      }, [] as SelectInput[]) ?? []
    );
  }, [roleData]);

  const createPermission = async () => {
    setLoading(true);
    await createPermissionMutation
      .mutateAsync({
        name: title.current?.value ?? '',
        identification: identification.current?.value ? identification.current?.value : identificationDefault,
        rolesId: selectedRoles,
        usersId: autoCompleteUser.map((x) => x.id)
      })
      .then((permission) => router.push(`/permissions/${permission.id}/view`))
      .catch((err) => {
        toggleToast(t('create_permission_error'));
        console.log(err);
      })
      .finally(() => setLoading(false));
  };

  const formatIdentification = (val: string) => {
    return val
      .replaceAll(' ', '_')
      .replaceAll('á', 'a')
      .replaceAll('é', 'e')
      .replaceAll('í', 'i')
      .replaceAll('ó', 'o')
      .replaceAll('ú', 'u')
      .replaceAll('´', '')
      .toLowerCase();
  };

  const permissionUsers = useMemo(() => {
    return (
      usersData?.map((option) => {
        return { id: option.id, label: option.email ?? '' };
      }) ?? []
    );
  }, [usersData]);

  return (
    <>
      <div className="w-4/6 bg-white px-5 pb-10 shadow shadow-gray-400">
        <InputText
          title={t('title.title')}
          type="text"
          required={true}
          id="create-permission-title"
          ref={title}
          className="rounded-md px-4 py-2 focus:outline-none"
          onChange={(val) => {
            setIdentificationDefault(formatIdentification(val));
          }}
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
            onChange={(event: SyntheticEvent, value: (string | AutocompleteInput) | (string | AutocompleteInput)[] | null) => {
              setAutoCompleteUser(value as AutocompleteInput[]);
            }}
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
              createPermission().catch((err) => {
                toggleToast(t('create_permission_error'));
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

export default withSnackbar(CreatePermission);
