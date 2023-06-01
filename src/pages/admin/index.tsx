/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLightbulb, faUser, faComment, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import { prisma } from '@/server/db';
import { IdeaState } from '@prisma/client';

interface DashboardItemInfo {
  label: string;
  value?: number;
  link?: string;
}
interface DashboardItemProps {
  title: string;
  info: DashboardItemInfo[];
  link: string;
  icon: ReactElement | null;
}
const DashboardItem = ({ title, icon, link, info }: DashboardItemProps) => {
  return (
    <>
      <div className="flex flex-1 flex-col justify-start border  bg-white p-3 text-blue-700 shadow my-2">
        <div className="group mb-5">
          <Link href={link} className="text-sm font-semibold uppercase group-hover:text-orange-400">
            <span className="mr-2 rounded bg-blue-700 px-2 py-1 text-white group-hover:bg-orange-400 group-hover:text-white">{icon}</span>
            {title}
          </Link>
        </div>
        <div>
          {info.map((item) => {
            return (
              <React.Fragment key={`${title}-${item.label}`}>
                {item.link && (
                  <Link href={item.link} className={'m-2 block text-sm hover:text-orange-400 hover:underline'}>
                    {item.label}
                    {item.value !== undefined ? ':' : ''} {item.value}
                  </Link>
                )}
                {!item.link && (
                  <p className={'m-2 text-sm'}>
                    {item.label}
                    {item.value !== undefined ? ':' : ''} {item.value}
                  </p>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </>
  );
};

const AdminDashboard = ({ ideasInfo, userInfo, commentInfo }: { ideasInfo: IdeasInfo; userInfo: UserInfo, commentInfo: CommentInfo }) => {
  const items = [
    {
      title: 'ideas',
      link: '/admin/ideas',
      icon: <FontAwesomeIcon icon={faLightbulb} />,
      info: [
        { label: 'Publicadas', value: ideasInfo.published, link: '/admin/ideas?published=true' },
        { label: 'Ideas en borrador', value: ideasInfo.draft, link: '/admin/ideas?draft=true' },
        { label: 'Borradas', value: ideasInfo.deleted, link: '/admin/ideas?deleted=true' },
        { label: 'Ideas prometedoras', value: ideasInfo.promising, link: '/admin/ideas?promising=true' }
      ]
    },
    {
      title: 'Usuarios',
      link: '/admin/users',
      icon: <FontAwesomeIcon icon={faUser} />,
      info: [
        { label: 'Usuarios totales', value: userInfo?.total ?? 0 },
        { label: 'Usuarios confirmados', value: userInfo?.confirmed ?? 0 },
        { label: 'Usuarios no confirmados', value: userInfo?.noConfirmed ?? 0 },
        { label: 'Usuarios anonimizados', value: userInfo?.anonymous ?? 0 },
        { label: 'Usuarios bloqueados', value: userInfo?.blocked ?? 0 },
        { label: 'Usuarios con roles especiales', value: userInfo?.withSpecialRoles ?? 0 }
      ]
    },
    {
      title: 'Comentarios',
      link: '/admin/comments',
      icon: <FontAwesomeIcon icon={faComment} />,
      info: [
        { label: 'Comentarios totales', value: commentInfo?.total ?? 0 },
        { label: 'Comentarios publicados en perfiles de usuarios', value: commentInfo?.inUser ?? 0 },
        { label: 'Comentarios publicados en ideas', value: commentInfo?.inIdeas ?? 0 }
      ]
    },
    {
      title: 'Contenido denunciado',
      link: '/admin/reported',
      icon: <FontAwesomeIcon icon={faExclamationTriangle} />,
      info: [
        { label: 'Contenido denunciado pendiente de revisión', value: 24 },
        { label: 'Contenido denunciado revisado', value: 22 },
        { label: 'Ideas reportadas como duplicadas', value: 2 }
      ]
    },
    {
      title: 'Gestor de contenidos (CMS)',
      link: '/admin/cms',
      icon: <FontAwesomeIcon icon={faExclamationTriangle} />,
      info: [
        { label: 'Home' },
        { label: 'Páginas' },
        { label: 'Repositorios' },
        { label: 'Elementos del menú' },
        { label: 'Elementos del pie de página' }
      ]
    }
  ];
  return (
    
    <div className="flex gap-3 max-sm:block ">
      {items.map((item) => {
        return <DashboardItem title={item.title} info={item.info} icon={item.icon} link={item.link} key={item.title} />;
      })}
    </div>
  );
};
interface IdeasInfo {
  published: number;
  draft: number;
  deleted: number;
  promising: number;
}
interface UserInfo {
  total: number;
  confirmed: number;
  noConfirmed: number;
  anonymous: number;
  blocked: number;
  withSpecialRoles: number;
}

interface CommentInfo {
  total: number;
  inUser: number;
  inIdeas: number;
}

const Admin = ({ ideasInfo, userInfo, commentInfo }: { ideasInfo: IdeasInfo; userInfo: UserInfo, commentInfo: CommentInfo }) => {
  return (
    <>
      <AdminDashboard ideasInfo={ideasInfo} userInfo={userInfo} commentInfo={commentInfo} />
    </>
  );
};

export default Admin;

Admin.getLayout = function getLayout(page: ReactElement) {
  return <Layout variant={LAYOUT.cms}>{page}</Layout>;
};

Admin.messages = ['Admin', ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  context.res.setHeader('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=59');

  const messages = await getUserLocaleMessages(context, Admin.messages);

  const ideas = await prisma.idea.groupBy({
    by: ['state'],
    _count: {
      state: true
    }
  });

  const users = await prisma.user.groupBy({
    by: ['confirmed', 'anonymous', 'isBlocked'],
    _count: {
      confirmed: true,
      anonymous: true,
      isBlocked: true
    }
  });

  const usersInfo: UserInfo = users.reduce(
    (acc, user) => {
      return {
        confirmed: user.confirmed ? acc.confirmed + 1 : acc.confirmed,
        noConfirmed: !user.confirmed ? acc.noConfirmed + 1 : acc.confirmed,
        anonymous: user.anonymous ? acc.anonymous + 1 : acc.anonymous,
        blocked: user.isBlocked ? acc.blocked + 1 : acc.blocked,
        total: acc.total + 1,
        withSpecialRoles: 0
      };
    },
    { confirmed: 0, noConfirmed: 0, anonymous: 0, blocked: 0, total: 0, withSpecialRoles: 0 }
  );

  const ideasInfo: IdeasInfo = {
    published: ideas.find((idea) => idea.state === IdeaState.PUBLISHED)?._count.state ?? 0,
    draft: ideas.find((idea) => idea.state === IdeaState.DRAFT)?._count.state ?? 0,
    deleted: ideas.find((idea) => idea.state === IdeaState.DELETED)?._count.state ?? 0,
    promising: 0
  };

  return {
    props: {
      messages,
      ideasInfo,
      usersInfo
    }
  };
}
