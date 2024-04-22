import { getUserLocaleMessages } from "@/utils/messages";
import { type GetServerSidePropsContext } from "next";
import { type ReactElement } from "react";
import Layout from "@/layout";
import DetailUserExtraField from "@/components/userExtraField/DetailUserExtraField";
import type { UserExtraField } from "@prisma/client";
import { prisma } from "@/server/db";
import { LAYOUT } from "@/constants";
import { get } from "@vercel/edge-config";
import { env } from "@/env.mjs";

function Page({userExtraField}: {userExtraField: UserExtraField}) {

  return <DetailUserExtraField userExtraField={userExtraField} />
}

Page.getLayout = function getLayout(page: ReactElement) {
  return <Layout namePage='settings' variant={LAYOUT.cms}>{page}</Layout>;
};

Page.messages = ['ViewPermission', 'CreateEditExtraFields', 'Unauthorized', ...Layout.messages];

export default Page;

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const messages = await getUserLocaleMessages(context, Page.messages);
  const setting = await get(env.NEXT_PUBLIC_CONFIG_CLIENT);
  const { id } = context.query

  const userExtraField = await prisma.userExtraField.findUniqueOrThrow({
      where: { id: id as string}
  })

  if (!userExtraField) {
      return {
          redirect: {
              permanet: false,
              destination: '/404'
          }
      }
  }

  return {
      props: {
          messages,
          setting,
          userExtraField: {
            ...userExtraField,
            createdAt: userExtraField.createdAt.getTime(),
            updatedAt: userExtraField.updatedAt.getTime()
          }
      }
  };
}

