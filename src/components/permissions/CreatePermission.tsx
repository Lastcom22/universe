import withSnackbar, { WithSnackbarProps } from '@/hoc/withSnackbar';
import { useTranslations } from 'next-intl';
import Button from '@/components/ui-component/Button';
import { type SelectInput } from '@/components/ui-component/SelectWithTitle';
import { useRouter } from 'next/router';
import SelectMultipleWithTitle from '@/components/ui-component/SelectMultipleWithTitle';
import InputText from '@/components/ui-component/InputText';
import { useRef, useState } from 'react';
import { api } from '@/utils/api';
import { useMemo } from 'react';
import LoadingCircle from '@/components/ui-component/LoadingCircle';
import { SelectChangeEvent } from '@mui/material';

const CreatePermission = ({ toggleToast }: {} & WithSnackbarProps) => {
  const t = useTranslations('CreatePermission');
  const router = useRouter();

  const createPermissionMutation = api.permission.create.useMutation();

  const title = useRef<HTMLInputElement>(null);
  const identification = useRef<HTMLInputElement>(null);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

  const { data: roleData } = api.role.getAll.useQuery();
  const [loading, setLoading] = useState(false);
  const [identificationDefault, setIdentificationDefault] = useState<string>('');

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
        rolesId: selectedRoles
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

  return (
    <>
      <div className="w-4/6 bg-white px-5 pb-10 shadow shadow-gray-400">
        <InputText
          label={t('title.title')}
          type="text"
          required={true}
          id="create-permission-title"
          ref={title}
          className="rounded-md border-2 px-4 py-2 focus:outline-none"
          onChange={(val) => {
            setIdentificationDefault(formatIdentification(val));
          }}
        />
        <InputText
          label={t('identification.title')}
          type="text"
          required={true}
          id="create-permission-identification"
          placeholder={identificationDefault}
          ref={identification}
          className="rounded-md border-2 px-4 py-2 focus:outline-none"
        />
        <SelectMultipleWithTitle
          title={t('roles.title')}
          label={t('description.role')}
          required={true}
          value={selectedRoles}
          onChange={setSelectedRoles}
          className="rounded-md border-2 px-4 focus:outline-none "
          id="select"
          options={roles}
        />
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
