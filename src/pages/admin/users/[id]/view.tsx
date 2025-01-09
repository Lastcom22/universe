import { v4 as uuidv4 } from 'uuid';
import { Button } from '@mui/material';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import type { Category, Comment, Contest, ContestToLanguage, Role } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import withPermission, { type WithPermissionProps } from '@/hof/withPermission';
import { usePathname } from 'next/navigation';
import withLanguage, { type WithLanguageProps } from '@/hof/withLanguage';
import { useMemo, useState, type ReactElement, useCallback } from 'react';
import { type FullUser } from '..';
import Admin from '../..';
import TextEntry from '@/components/ui-component/Admin/TextEntry';
import SelectEntry from '@/components/ui-component/Admin/SelectEntry';
import AvatarEntry from '@/components/ui-component/Admin/AvatarEntry';
import AutocompleteWithTitle from '@/components/ui-component/AutocompleteWithTitle';
import { type AutocompleteRenderInputParams, TextField } from '@mui/material';
import { env } from '@/env.mjs';
import { get } from '@vercel/edge-config';
import useUserLanguage from '@/hooks/useUserLanguage';
import DateTimeFormat from '@/utils/dates/DateTimeFormat';
import Link from 'next/link';

const AdminViewUser = ({
  user,
  roles,
  categories,
  contest,
  getLanguageId,
  checkPermission
}: {
  user: FullUser & { Comment: Comment[]; categories: Category[]; contests: (Contest & { contestInfo: ContestToLanguage[] })[] };
  roles: Role[];
  categories: Category[];
  contest: (Contest & { contestInfo: ContestToLanguage[] })[];
} & WithLanguageProps &
  WithPermissionProps) => {
  const t = useTranslations('AdminUsers');
  const LangId = getLanguageId();
  const langUser = useUserLanguage();
  const [isUpdating, setIsUpdating] = useState(false);
  const isAllowed = checkPermission('update_user');

  const [data, setData] = useState({
    name: user.name ?? '',
    contest: user.contests.map((c) => ({
      id: c.id,
      label: c.contestInfo.find((info) => info.languageId === LangId)?.title ?? c.contestInfo[0]?.title ?? ''
    })),
    roleId: user.roleId ?? undefined,
    categories: user.categories.map((c) => ({ id: c.id, label: c.name })),
    details: {
      firstLastName: user.details?.firstLastName ?? '',
      secondLastName: user.details?.secondLastName ?? '',
      cityId: user.details?.cityId ?? undefined
    }
  });

  const [deleteCategory, setDeleteCategory] = useState<string[]>([]);

  const [deleteContest, setDeleteContest] = useState<string[]>([]);

  const router = useRouter();
  const pathname = usePathname();
  const update = api.users.update.useMutation();
  const anonymous = api.users.anonymous.useMutation();

  const addPoints = api.users.addPoints.useMutation();

  const addKarmas = (type: string) => {
    const confirm = window.confirm(t('dialogTitle'));
    if (confirm) {
      addPoints
        .mutateAsync({
          id: user.id,
          type: type
        })
        .then(() => {
          router.reload();
        })
        .catch((err) => {
          console.error(err);
        });
    }
  };

  const ActionDeleteCategory = useCallback(
    (val: string) => {
      if (!deleteCategory.includes(val)) {
        setDeleteCategory((prev) => [...prev, val]);
      }
    },
    [deleteCategory]
  );

  const ActionDeleteContest = useCallback(
    (val: string) => {
      if (!deleteContest.includes(val)) {
        setDeleteContest((prev) => [...prev, val]);
      }
    },
    [deleteContest]
  );

  const roleOptions = useMemo(() => roles.map((role) => ({ id: role.id, label: role.name })), [roles]);

  const doBlock = (block = true) => {
    const confirm = window.confirm(t('dialogTitle'));
    if (confirm) {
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
    }
  };

  const doAnonymize = () => {
    const confirm = window.confirm(t('dialogTitle'));
    if (confirm) {
      const userUnique = uuidv4();
      const userName = `user-${userUnique}`;
      const email = `${userName}@ideas4all.com`;
      anonymous
        .mutateAsync({
          id: user.id,
          userName: userName,
          email: email,
          lasName: userUnique,
          name: 'user'
        })
        .then(() => {
          router.reload();
        })
        .catch((err) => {
          console.error(err);
        });
    }
  };
  const save = () => {
    if (isAllowed) {
      update
        .mutateAsync({
          id: user.id,
          ...data,
          roleId: data.roleId ?? '',
          deleteCategory: deleteCategory,
          deleteContest: deleteContest
        })
        .catch((err) => {
          console.error(err);
        })
        .finally(() => {
          setIsUpdating(false);
        });
    }
  };

  const roleExpert = roleOptions.find((role) => role.id === data.roleId)?.label;

  const basePath = useMemo(() => window.location.href.replace(pathname, ''), [pathname]);

  const activationLink = `${basePath}/activate/${user.id}`;

  const selectedCategoriesIds = useMemo(() => data.categories.map((c) => c.id), [data.categories]);

  const filteredCategories = useMemo(
    () => categories.filter((c) => !selectedCategoriesIds.includes(c.id)).map((c) => ({ id: c.id, label: c.name })),
    [selectedCategoriesIds, categories]
  );
  //contest filter
  const selectedContestIds = useMemo(() => data.contest.map((c) => c.id), [data.contest]);
  const filteredContest = useMemo(
    () =>
      contest
        .filter((c) => !selectedContestIds.includes(c.id))
        .map((c) => ({
          id: c.id,
          label: c.contestInfo.find((info) => info.languageId === LangId)?.title ?? c.contestInfo[0]?.title ?? ''
        })),
    [selectedContestIds, contest, LangId]
  );

  return (
    <>
      <div className="w-full justify-end gap-2 max-sm:grid max-sm:grid-cols-2 sm:flex ">
        {isAllowed &&
          (!isUpdating ? (
            <Button
              className="border border-solid border-blue-500"
              onClick={() => {
                setIsUpdating(true);
              }}
            >
              {t('edit')}
            </Button>
          ) : (
            <Button className="border border-solid border-blue-500" onClick={save}>
              {t('save')}
            </Button>
          ))}

        {!user.isBlocked ? (
          <Button className="border border-solid border-blue-500" onClick={() => doBlock()}>
            {t('block')}
          </Button>
        ) : (
          <Button className="border border-solid border-blue-500" onClick={() => doBlock(false)}>
            {t('unblock')}
          </Button>
        )}
        <Button className="border border-solid border-blue-500" onClick={() => doAnonymize()}>
          {t('anonymize')}
        </Button>
        {!user.confirmed && (
          <Link href={activationLink} target="_blank">
            <Button className="border border-solid border-blue-500">{t('confirm')}</Button>
          </Link>
        )}
        <Button
          className="border border-solid border-blue-500"
          onClick={() => {
            addKarmas('k-reward');
          }}
        >
          {t('reward')}
        </Button>
        <Button
          className="border border-solid border-blue-500"
          onClick={() => {
            addKarmas('k-penalty');
          }}
        >
          {t('penalize')}
        </Button>
      </div>
      <div className="w-full rounded bg-white p-5 shadow-md">
        <h2 className="mb-6">{t('details')}</h2>
        <div className="flex flex-col gap-2">
          <TextEntry namespace={'AdminUsers'} label={'id'} value={user.id} />
          <hr />
          <AvatarEntry label={'avatar'} value={user.details?.image ?? user.image} />
          <hr />
          <SelectEntry
            label={'role'}
            options={roleOptions}
            value={data.roleId ?? null}
            editing={isUpdating}
            setData={(val: string) => setData((prev) => ({ ...prev, roleId: val }))}
          />
          <hr className=" " />
          <TextEntry
            namespace={'AdminUsers'}
            label={'name'}
            value={data.name}
            editing={isUpdating}
            setData={(val: string) => setData((prev) => ({ ...prev, name: val }))}
          />
          <hr className=" " />
          <TextEntry
            namespace={'AdminUsers'}
            label={'firstLastName'}
            value={data.details?.firstLastName}
            editing={isUpdating}
            setData={(val: string) => setData((prev) => ({ ...prev, details: { ...prev.details, firstLastName: val } }))}
          />
          <hr className=" " />
          <TextEntry
            namespace={'AdminUsers'}
            label={'secondLastName'}
            value={data.details?.secondLastName}
            editing={isUpdating}
            setData={(val: string) => setData((prev) => ({ ...prev, details: { ...prev.details, secondLastName: val } }))}
          />
          <hr className=" " />
          <TextEntry namespace={'AdminUsers'} label={'activation_link'} value={!user.confirmed ? activationLink : t('verified')} />
          <hr className=" " />
          <TextEntry namespace={'AdminUsers'} label={'email'} value={user.email} />
          <hr className=" " />
          <TextEntry namespace={'AdminUsers'} label={'karma'} value={user.totalKarma} />
          <hr className=" " />
          <TextEntry namespace={'AdminUsers'} label={'ideas'} value={user.ideas.length} />
          <hr className=" " />
          <TextEntry namespace={'AdminUsers'} label={'comments'} value={user.Comment.length} />
          <hr className=" " />
          <TextEntry
            namespace={'AdminUsers'}
            label={'createdAt'}
            value={DateTimeFormat(new Date(user.createdAt as unknown as number), langUser[1])}
          />
          <hr className=" " />
          <TextEntry
            namespace={'AdminUsers.grid'}
            label={'lastConnection'}
            value={user.lastConnectionAt ? DateTimeFormat(new Date(user.lastConnectionAt as unknown as number), langUser[1]) : ''}
          />
          <hr className=" " />
          <TextEntry
            namespace={'AdminUsers'}
            label={'updatedAt'}
            value={DateTimeFormat(new Date(user.updatedAt as unknown as number), langUser[1])}
          />
          {(roleExpert === 'ADMIN' || roleExpert === 'EXPERT' || roleExpert === 'BACKOFFICE') && (
            <>
              <AutocompleteWithTitle
                id=""
                disabled={!isUpdating}
                multiple
                onChange={(_, val) => {
                  if (val && Array.isArray(val)) {
                    setData((prev) => ({ ...prev, categories: val }));
                    setDeleteCategory((prev) => {
                      const idsToRemove = val.map((x) => x.id);
                      return prev.filter((c) => !idsToRemove.includes(c));
                    });
                  }
                }}
                options={filteredCategories.map((c) => {
                  return { id: c.id, label: c.label };
                })}
                title={t('expert_of')}
                onDelete={(val) => {
                  if (isUpdating) {
                    setData((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== val.id) }));
                    ActionDeleteCategory(val.id);
                  }
                }}
                renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('category')} />}
                value={data.categories}
              />

              <AutocompleteWithTitle
                id="contest"
                disabled={!isUpdating}
                multiple
                containerClassName="mt-0"
                onChange={(_, val) => {
                  if (val && Array.isArray(val)) {
                    setData((prev) => ({ ...prev, contest: val }));
                    setDeleteContest((prev) => {
                      const idsToRemove = val.map((x) => x.id);
                      return prev.filter((c) => !idsToRemove.includes(c));
                    });
                  }
                }}
                options={filteredContest.map((c) => {
                  return { id: c.id, label: c.label };
                })}
                onDelete={(val) => {
                  if (isUpdating) {
                    setData((prev) => ({ ...prev, contest: prev.contest.filter((c) => c.id !== val.id) }));
                    ActionDeleteContest(val.id);
                  }
                }}
                renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label={t('Contest')} />}
                value={data.contest}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};

const app = ({
  user,
  roles,
  categories,
  contest
}: {
  user: FullUser & { Comment: Comment[]; categories: Category[]; contests: (Contest & { contestInfo: ContestToLanguage[] })[] };
  roles: Role[];
  categories: Category[];
  contest: (Contest & { contestInfo: ContestToLanguage[] })[];
}) => {
  const UserAdmin = withLanguage(withPermission(AdminViewUser));

  return <UserAdmin categories={categories} roles={roles} user={user} contest={contest} />;
};

export default app;

app.getLayout = function getLayout(page: ReactElement) {
  return (
    <Layout namePage="users" variant={LAYOUT.cms} guard={GUARDS.BACKOFFICE}>
      {page}
    </Layout>
  );
};

app.messages = ['AdminUsers', ...Admin.messages, ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, app.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query;

  const user = await prisma.user.findUnique({
    where: {
      id: id as string
    },
    include: {
      role: true,
      ideas: true,
      details: true,
      Comment: true,
      categories: true,
      contests: {
        include: {
          contestInfo: true
        }
      }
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
  const categories = await prisma.category.findMany({ where: { active: true } });

  const contest = await prisma.contest.findMany({ where: { active: true }, include: { contestInfo: true } });

  return {
    props: {
      messages,
      setting,
      roles,
      contest: contest.map((contest) => ({
        ...contest,
        endDate: contest.endDate.getTime(),
        deliberationDate: contest.deliberationDate?.getTime() ?? null,
        voteDate: contest.voteDate?.getTime() ?? null,
        startDate: contest.startDate.getTime()
      })),
      categories: categories.map((cat) => ({
        ...cat,
        createdAt: cat.createdAt.getTime()
      })),
      user: {
        ...user,
        Comment: user.Comment.map((c) => ({
          createdAt: c.createdAt.getTime()
        })),
        contests: user.contests.map((contest) => ({
          ...contest,
          endDate: contest.endDate.getTime(),
          deliberationDate: contest.deliberationDate?.getTime() ?? null,
          voteDate: contest.voteDate?.getTime() ?? null,
          startDate: contest.startDate.getTime()
        })),
        categories: user.categories.map((cat) => ({
          ...cat,
          createdAt: cat.createdAt.getTime()
        })),
        emailVerified: user.emailVerified?.getTime() ?? null,
        lastConnectionAt: user.lastConnectionAt?.getTime() ?? null,
        passwordUpdatedAt: user.passwordUpdatedAt?.getTime() ?? null,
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
