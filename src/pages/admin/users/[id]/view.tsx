/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import Button from '@/components/ui-component/Button';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { Avatar, FormControl, InputLabel, MenuItem, Select, TextField } from '@mui/material';
import type { Comment, Role } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import { usePathname } from 'next/navigation';
import { useMemo, useState, type ReactElement } from 'react';
import { type FullUser } from '..';
import Admin from '../..';
import type { AutocompleteInput } from '@/components/ui-component/AutocompleteWithTitle';

const TextEntry = ({
  label,
  value,
  editing,
  setData
}: {
  label: string;
  value: number | string | null;
  editing?: boolean;
  setData?: (val: string) => void;
}) => {
  const t = useTranslations('AdminUsers');

  return (
    <div className="flex w-full">
      <span className="mr-2 font-bold">{t(label)}:</span>
      {editing ? (
        <>
          <TextField value={value} onChange={(ev) => setData?.(ev.target.value)} label={t(label)} />
        </>
      ) : (
        <span>{value}</span>
      )}
    </div>
  );
};
const SelectEntry = ({
  label,
  value,
  options,
  editing,
  setData
}: {
  label: string;
  value: string | null;
  options: AutocompleteInput[];
  editing?: boolean;
  setData?: (val: string) => void;
}) => {
  const t = useTranslations('AdminUsers');

  return (
    <div className="flex w-full">
      <span className="mr-2 font-bold">{t(label)}:</span>
      {editing ? (
        <>
          <FormControl fullWidth>
            <InputLabel id={`${label}-label`}>{t(label)}</InputLabel>
            <Select
              labelId={`${label}-label`}
              id={`${label}`}
              value={value}
              label={t(label)}
              onChange={(ev) => {
                setData?.(ev.target.value as string);
              }}
            >
              {options.map((item) => {
                return (
                  <MenuItem key={item.id} value={item.id}>
                    {item.label}
                  </MenuItem>
                );
              })}
            </Select>
          </FormControl>
        </>
      ) : (
        <span>{options.find((opt) => opt.id === value)?.label ?? ''}</span>
      )}
    </div>
  );
};
const AvatarEntry = ({ label, value }: { label: string; value: string | null }) => {
  const t = useTranslations('AdminUsers');

  return (
    <div className="flex w-full">
      <span className="mr-2 align-middle font-bold">{t(label)}:</span>
      <Avatar src={value ?? ''} />
    </div>
  );
};

const AdminViewUser = ({ user, roles }: { user: FullUser & { Comment: Comment[] }; roles: Role[] }) => {
  const t = useTranslations('AdminUsers');
  const [isUpdating, setIsUpdating] = useState(false);
  const formatter = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'medium' });

  const [data, setData] = useState({
    name: user.name ?? '',
    roleId: user.roleId ?? undefined,
    details: {
      firstLastName: user.details?.firstLastName ?? '',
      secondLastName: user.details?.secondLastName ?? ''
    }
  });

  const router = useRouter();
  const pathname = usePathname();
  const update = api.users.update.useMutation();

  const roleOptions = useMemo(() => roles.map((role) => ({ id: role.id, label: role.name })), [roles]);

  const doBlock = (block = true) => {
    update
      .mutateAsync({
        id: user.id,
        isBlocked: block
      })
      .then(() => {
        router.reload();
      })
      .catch((err) => {
        console.error(err);
      });
  };
  const doAnonymize = (anonymous = true) => {
    update
      .mutateAsync({
        id: user.id,
        anonymous
      })
      .then(() => {
        router.reload();
      })
      .catch((err) => {
        console.error(err);
      });
  };

  const save = () => {
    update
      .mutateAsync({
        id: user.id,
        ...data
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };

  const basePath = useMemo(() => window.location.href.replace(pathname, ''), []);

  const activationLink = `${basePath}/activate/${user.id}`;

  return (
    <>
      <div className="flex w-full justify-end gap-2">
        {!isUpdating ? (
          <Button
            label={t('edit')}
            onClick={() => {
              setIsUpdating(true);
            }}
          />
        ) : (
          <Button label={t('save')} onClick={save} />
        )}
        {!user.isBlocked ? (
          <Button label={t('block')} onClick={() => doBlock()} />
        ) : (
          <Button label={t('unblock')} onClick={() => doBlock(false)} />
        )}
        {!user.anonymous ? (
          <Button label={t('anonymize')} onClick={() => doAnonymize()} />
        ) : (
          <Button label={t('unanonymize')} onClick={() => doAnonymize(false)} />
        )}
        <Button
          label={t('reward')}
          onClick={() => {
            console.log('reward');
          }}
        />
        <Button
          label={t('penalize')}
          onClick={() => {
            console.log('penalize');
          }}
        />
      </div>
      <div className="w-full rounded bg-white p-5">
        <h2 className="mb-5">{t('details')}</h2>
        <div className="flex flex-col gap-2">
          <TextEntry label={'id'} value={user.id} />
          <hr />
          <AvatarEntry label={'avatar'} value={user.details?.image ?? user.image} />
          <hr />
          <SelectEntry
            label="role"
            options={roleOptions}
            value={data.roleId ?? null}
            editing={isUpdating}
            setData={(val: string) => setData((prev) => ({ ...prev, roleId: val }))}
          />
          <hr className=" " />
          <TextEntry
            label={'name'}
            value={data.name}
            editing={isUpdating}
            setData={(val: string) => setData((prev) => ({ ...prev, name: val }))}
          />
          <hr className=" " />
          <TextEntry
            label={'firstLastName'}
            value={data.details?.firstLastName}
            editing={isUpdating}
            setData={(val: string) => setData((prev) => ({ ...prev, details: { ...prev.details, firstLastName: val } }))}
          />
          <hr className=" " />
          <TextEntry
            label={'secondLastName'}
            value={data.details?.secondLastName}
            editing={isUpdating}
            setData={(val: string) => setData((prev) => ({ ...prev, details: { ...prev.details, secondLastName: val } }))}
          />
          <hr className=" " />
          <TextEntry label={'activation_link'} value={!user.emailVerified ? activationLink : t('verified')} />
          <hr className=" " />
          <TextEntry label={'email'} value={user.email} />
          <hr className=" " />
          <TextEntry label={'ideas'} value={user.ideas.length} />
          <hr className=" " />
          <TextEntry label={'comments'} value={user.Comment.length} />
          <hr className=" " />
          <TextEntry label={'createdAt'} value={formatter.format(new Date(user.createdAt as unknown as number))} />
          <hr className=" " />
          <TextEntry label={'updatedAt'} value={formatter.format(new Date(user.updatedAt as unknown as number))} />
        </div>
      </div>
    </>
  );
};

export default AdminViewUser;

AdminViewUser.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

AdminViewUser.messages = ['AdminUsers', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, AdminViewUser.messages);

  const { id } = context.query;

  const user = await prisma.user.findUnique({
    where: {
      id: id as string
    },
    include: {
      role: true,
      ideas: true,
      details: true,
      Comment: true
    }
  });

  if (!user) {
    return {
      redirect: {
        permanent: false,
        destination: '/404'
      }
    };
  }
  const roles = await prisma.role.findMany();

  return {
    props: {
      messages,
      roles,
      user: {
        ...user,
        emailVerified: user.emailVerified?.getTime() ?? null,
        createdAt: user.createdAt.getTime(),
        updatedAt: user.updatedAt.getTime(),
        ideas: user.ideas.map((i) => ({
          ...i,
          createdAt: i.createdAt.getTime(),
          updatedAt: i.updatedAt.getTime()
        }))
      }
    }
  };
}
