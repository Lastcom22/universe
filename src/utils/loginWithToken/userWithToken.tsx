import crypto from 'crypto';
import fs from 'fs';
import { prisma } from '@/server/db';
import { env } from '@/env.mjs';

type user = {
  email: string | undefined;
  sap_id: string | undefined;
  name: string | undefined;
  lastname: string | undefined;
  city: string | undefined;
  expiration_date: Date | undefined;
};

export async function getTokenProps(tokenHash: string) {
  const privateKey = fs.readFileSync(`src/config/${env.NEXT_PUBLIC_CONFIG_CLIENT}/rtve-private.pem`, 'utf-8');
  const dateNow = new Date();

  const key = crypto.createPrivateKey(privateKey);
  try {
    const decodedToken = decodeURIComponent(tokenHash);
    const bufferEncryptedData = Buffer.from(decodedToken, 'base64');
    const decryptedData = crypto.privateDecrypt(
      {
        key: key,
        padding: crypto.constants.ENGINE_METHOD_RSA,
        oaepHash: 'sha256'
      },
      bufferEncryptedData
    );

    const dataUser = decryptedData.toString('ascii');
    const parts = dataUser.split('|');
    const formattedData = {
      email: parts[0],
      sap_id: parts[1],
      name: parts[2],
      lastname: parts[3],
      city: parts[4],
      expiration_date: parts[5]
    } as user;

    if (formattedData?.expiration_date && new Date(formattedData.expiration_date) >= dateNow) {
      let user = await prisma.user.findFirst({
        where: {
          email: formattedData.email
        }
      });

      if (!user && formattedData?.email) {
        const userName = formattedData?.email.split('@')[0];
        user = await prisma.user.create({
          data: {
            email: formattedData.email,
            isSSO: true,
            confirmed: true,
            name: userName,
            emailVerified: dateNow,
            details: {
              create: {
                firstName: formattedData.name,
                firstLastName: formattedData.lastname
              }
            }
          }
        });
      }

      return {
        user: {
          ...user,
          createdAt: user?.createdAt.getTime(),
          updatedAt: user?.updatedAt.getTime(),
          emailVerified: user?.emailVerified?.getTime() ?? null,
          passwordUpdatedAt: user?.passwordUpdatedAt?.getTime() ?? null
        },
        error: ''
      };
    } else {
      return { user: '', error: 'expired' };
    }
  } catch (error) {
    return { user: '', error: 'decryptionError' };
  }
}
