/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import React from 'react';
import { GUARDS, LAYOUT } from '@/constants';
import Layout from '@/layout';
import { type GetServerSidePropsContext } from 'next';
import { type ReactElement } from 'react';
import { getUserLocaleMessages } from '@/utils/messages';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { type IconProp } from '@fortawesome/fontawesome-svg-core';
import { faLightbulb, faUser, faComment, faExclamationTriangle } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import { prisma } from '@/server/db';
import { IdeaState } from '@prisma/client';
import { useTranslations } from 'next-intl';
import {type EdgeConfig } from '@/types/edge_config';
import { get } from '@vercel/edge-config';
import { env } from '@/env.mjs';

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
      <div className="border  bg-white p-5 text-blue-700 shadow">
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

const AdminDashboard = ({ ideasInfo, userInfo, commentInfo, reportAbuse }: { ideasInfo: IdeasInfo; userInfo: UserInfo; commentInfo: CommentInfo; reportAbuse: AbuseReport }) => {
  const t = useTranslations("Admin")
  const items = [
    {
      title: t('ideas.ideas'),
      link: '/admin/ideas',
      icon: <FontAwesomeIcon icon={faLightbulb as IconProp} />,
      info: [
        { label: t('ideas.published'), value: ideasInfo.published, link: '/admin/ideas?state=published' },
        { label: t('ideas.draft'), value: ideasInfo.draft, link: '/admin/ideas?state=draft' },
        { label: t('ideas.deleted'), value: ideasInfo.deleted, link: '/admin/ideas?state=deleted'},
        { label: t('ideas.promising'), value: ideasInfo.promising, link: '/admin/ideas?state=promising'}
      ]
    },
    {
      title: t('users.users'),
      link: '/admin/users',
      icon: <FontAwesomeIcon icon={faUser as IconProp} />,
      info: [
        { label: t('users.total'), value: userInfo?.total ?? 0, link: '/admin/users' },
        { label: t('users.confirmed'), value: userInfo?.confirmed ?? 0, link: '/admin/users?state=confirmed' },
        { label: t('users.no_confirmed'), value: userInfo?.noConfirmed ?? 0, link: '/admin/users?state=noConfirmed' },
        { label: t('users.anonymous'), value: userInfo?.anonymous ?? 0, link: '/admin/users?state=anonymous'  },
        { label: t('users.blocked'), value: userInfo?.blocked ?? 0, link: '/admin/users?state=blocked' },
        { label: t('users.special'), value: userInfo?.withSpecialRoles ?? 0, link: '/admin/users?state=withSpecialRoles' }
      ]
    },
    {
      title: t('comments.comments'),
      link: '/admin/comments',
      icon: <FontAwesomeIcon icon={faComment as IconProp} />,
      info: [
        { label: t('comments.total'), value: commentInfo?.total ?? 0 },
        { label: t('comments.contribute'), value: commentInfo?.contribution ?? 0 },
        { label: t('comments.commentIdea'), value: commentInfo?.comentIdea ?? 0 }
      ]
    },
    {
      title: t('reported.reported'),
      link: '/admin/config/reportedContent',
      icon: <FontAwesomeIcon icon={faExclamationTriangle as IconProp} />,
      info: [
        { label: t('reported.pending'), link: "/admin/config/reportedContent", value: reportAbuse.pending ?? 0 },
        { label: t('reported.reviewed'), link: "/admin/config/reportedContent?reviewed=true", value: reportAbuse.managed ?? 0 },
        { label: t('reported.duplicated'), link: "/admin/expert-area?search=true", value: reportAbuse.duplicate ?? 0 }
      ]
    },
    {
      title: t('cms.cms'),
      link: '/admin/cms',
      icon: <FontAwesomeIcon icon={faExclamationTriangle as IconProp} />,
      info: [
        { label: t('cms.pages'), link: "/admin/cms" },
        { label: t('cms.menu_item'), link: "/admin/cms/menu" },
        { label: t('cms.footer_item'), link: "/admin/cms/footerMenu" }
      ]
    }
  ];
  return (
    <div className="grid sm:grid-cols-4 gap-2">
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

interface AbuseReport {
  managed: number,
  pending: number,
  duplicate: number,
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
  contribution: number;
  comentIdea: number;
}

const Admin = ({ ideasInfo, userInfo, commentInfo, reportAbuse }: { ideasInfo: IdeasInfo; userInfo: UserInfo; commentInfo: CommentInfo; reportAbuse: AbuseReport }) => {
  return (
    <>
      <AdminDashboard ideasInfo={ideasInfo} userInfo={userInfo} commentInfo={commentInfo} reportAbuse={reportAbuse} />
    </>
  );
};

export default Admin;

Admin.getLayout = function getLayout(page: ReactElement) {
  return <Layout namePage='admin' variant={LAYOUT.cms} guard={GUARDS.DASHBOARD}>{page}</Layout>;
};

Admin.messages = ['Admin', ...Layout.messages];

export async function getServerSideProps(context: GetServerSidePropsContext) {
  context.res.setHeader('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=59');

  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;

  const messages = await getUserLocaleMessages(context, Admin.messages);

  const abuseReportManaged =  await prisma.abuseReport.count({
    where: {
      Managed: true
    }
  })

  const abuseReportPending =  await prisma.abuseReport.count({
    where: {
      Managed: false
    }
  })

  const ideasReportDuplicate = await prisma.idea.count({
    where: {
      active: true,
      reportDuplicate: true
    }
  })

  const ideas = await prisma.idea.groupBy({
    by: ['state'],
    _count: {
      state: true
    },
  });

  const confirmedUsersCount = await prisma.user.count({
    where: {
      confirmed: true
    }
  });
  
  const unconfirmedUsersCount = await prisma.user.count({
    where: {
      confirmed: false
    }
  });
  
  const anonymousUsersCount = await prisma.user.count({
    where: {
      anonymous: true
    }
  });
  
  const blockedUsersCount = await prisma.user.count({
    where: {
      isBlocked: true
    }
  });

  const withSpecialRoles = await prisma.user.count({
    where: {
      NOT: [
        { role: null }, 
        { role: { name: 'USER' } }
      ]
    }
  });

  const totalComments = await prisma.comment.count({
    where: {
      active: true,
      type: 'IDEA',
    }
  })

  const contribution = await prisma.comment.count({
    where: {
      active: true,
      type: 'IDEA',
      isContribution: true
    }
  })

  const comentIdea = await prisma.comment.count({
    where: {
      active: true,
      type: 'IDEA',
      isContribution: false
    }
  })

  const commentInfo = {
    contribution: contribution,
    total: totalComments,
    comentIdea: comentIdea
    
  }

  const reportAbuse = {
    managed: abuseReportManaged,
    pending: abuseReportPending,
    duplicate: ideasReportDuplicate,
  }

  const userInfo = {
    confirmed: confirmedUsersCount,
    noConfirmed: unconfirmedUsersCount,
    anonymous: anonymousUsersCount,
    blocked: blockedUsersCount,
    total: confirmedUsersCount + unconfirmedUsersCount + anonymousUsersCount + blockedUsersCount,
    withSpecialRoles: withSpecialRoles 
  };
  

  const ideasInfo: IdeasInfo = {
    published: ideas.find((idea) => idea.state === IdeaState.PUBLISHED)?._count.state ?? 0,
    draft: ideas.find((idea) => idea.state === IdeaState.DRAFT)?._count.state ?? 0,
    deleted: ideas.find((idea) => idea.state === IdeaState.DELETED)?._count.state ?? 0,
    promising: 0
  };

  return {
    props: {
      messages,
      setting,
      ideasInfo,
      userInfo,
      reportAbuse,
      commentInfo
    }
  };
}
