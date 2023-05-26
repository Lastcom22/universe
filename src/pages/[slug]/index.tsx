import Button from '@/components/ui-component/Button';
import ModalConfirmationDelete from '@/components/ui-component/ModalConfirmationDelete';
import SelectWithTitle from '@/components/ui-component/SelectWithTitle';
import { LAYOUT } from '@/constants';
import Layout from '@/layout';
import { prisma } from '@/server/db';
import { api } from '@/utils/api';
import { getUserLocaleMessages } from '@/utils/messages';
import { Box, Dialog, DialogActions, DialogContent, DialogTitle, Modal } from '@mui/material';
import { DataGridPremium, GridActionsCellItem, type GridColDef } from '@mui/x-data-grid-premium';
import type { Page, PageToWidget, Widget } from '@prisma/client';
import { type GetServerSidePropsContext } from 'next';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';
import React, { useState, type ReactElement } from 'react';

const CmsPage = ({ slug }: { slug: string }) => {
  const t = useTranslations('');

  console.log(slug)
  return <></>;
};

export default CmsPage;

CmsPage.messages = [...Layout.messages];
CmsPage.getLayout = function getLayout(page: ReactElement) {
  return <Layout>{page}</Layout>;
};

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, CmsPage.messages);
  const { slug } = context.query;

  return {
    props: {
      messages,
      slug
    }
  };
}
