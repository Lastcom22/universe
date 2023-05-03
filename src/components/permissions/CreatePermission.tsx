import withSnackbar, { WithSnackbarProps } from '@/hoc/withSnackbar';
import { useTranslations } from 'next-intl';
import Button from '@/components/ui-component/Button';
import { type SelectInput } from '@/components/ui-component/Select';

import Select from '@/components/ui-component/Select';
import InputText from '@/components/ui-component/InputText';
import { useRef } from 'react';
import { api } from '@/utils/api';
import { useMemo } from 'react';

const CreatePermission = ({ toggleToast }: {} & WithSnackbarProps) => {
  const t = useTranslations('CreatePermission');

  const title = useRef<HTMLInputElement>(null);
  const identification = useRef<HTMLInputElement>(null);

  const { data: roleData } = api.role.getAll.useQuery();

  const roles = useMemo(() => {
    return (
      roleData?.reduce(
        (acc, role) => {
          return [...acc, { value: role.id, text: role.name }];
        },
        [{ value: null, text: t('description.role') }] as SelectInput[]
      ) ?? []
    );
  }, [roleData]);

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
        />
        <InputText
          label={t('identification.title')}
          type="text"
          required={true}
          id="create-permission-identification"
          ref={identification}
          className="rounded-md border-2 px-4 py-2 focus:outline-none"
        />
        <Select
          label={t('roles.title')}
          required={true}
          ref={null}
          className="rounded-md border-2 px-4 py-2 focus:outline-none "
          id="select"
          options={roles}
        />
        <div className="flex flex-1 flex-row items-end">
          <Button
            classButton="w-56 text-white"
            label={t('save')}
            onClick={() => {
              //createPermission().catch((err) => console.log(err));
            }}
          />
        </div>
      </div>
    </>
  );
};

export default withSnackbar(CreatePermission);
