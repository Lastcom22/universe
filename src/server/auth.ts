/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import { type GetServerSidePropsContext } from 'next';
import { getServerSession, type NextAuthOptions, type DefaultSession } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import EmailProvider from 'next-auth/providers/email';
import AzureProvider from 'next-auth/providers/azure-ad';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { env } from '@/env.mjs';
import { prisma } from '@/server/db';
import { type Role } from '@prisma/client';
import { comparePasswords } from '@/utils/passwordHash/passwordUtils';
import { get } from '@vercel/edge-config';
import type { EdgeConfig } from '@/types/edge_config';
import { identityProvider } from '@/utils/identityProvider';
import { serviceProvider } from '@/utils/serviceProvider';
import { type IdentityProvider } from 'saml2-js';
import { createUserUc3mWithSSO, type samlUser } from '@/utils/userSAML/uc3m/createUserSSO';
import { createUserHackiaWithSSO, type samlUserHackia } from '@/utils/userSAML/hackia/createUserHackia';
import { createUserSantaLuciaWithSSO, type SAMLAttributesSantalucia } from '@/utils/userSAML/santalucia/createUserSantalucia';
import { createUserRepsolWithSSO, type samlUserRepsol } from '@/utils/userSAML/repsol/createUserRepsol';
import { decodeToken } from '@/utils/decode_hash/verifyToken_hmac_bpd';
import { sessionUserBpd } from '@/utils/loginWithToken/userTokenBpd';
import { formatPayloadBpd, verifyTokenHmac } from '@/utils/decode_hash/verifyToken_hmac_bpd';
import { decodeTokenWithCerts, formatPayloadRtve, verifyTokenRtve } from '@/utils/decode_hash/decodeTokenWithCert_rtve';
import { sessionUserRtve } from '@/utils/loginWithToken/userWithTokenRtve';
import { createUserBpdWithSSO, type samlUserBpd } from '@/utils/userSAML/bpd/createUserBpd';

/**
 *
 *
 *
 *
 *
 *
 *
 *
 * Module augmentation for `next-auth` types. Allows us to add custom properties to the `session`
 * object and keep type safety.
 *
 * @see https://next-auth.js.org/getting-started/typescript#module-augmentation
 */
declare module 'next-auth' {
  interface Session extends DefaultSession {
    user: {
      id: string;
      // ...other properties
      role: Role | null;
      isBlocked: boolean;
      confirmed: boolean;
    } & DefaultSession['user'];
  }

  interface User {
    //   // ...other properties
    role: Role | null;
  }
}

const settings = (await get(env.NEXT_PUBLIC_CONFIG_CLIENT)) as EdgeConfig;

const sessionCookies = settings.login.session_cookies_expires ? parseInt(settings.login.session_cookies_expires) : 30 * 24 * 60 * 60;

/**
 * Options for NextAuth.js used to configure adapters, providers, callbacks, etc.
 *
 * @see https://next-auth.js.org/configuration/options
 */
export const authOptions: NextAuthOptions = {
  callbacks: {
    async signIn(user) {
      const userInDB = await prisma.user.findUnique({ where: { id: user.user.id } });
      if (userInDB && (userInDB.isBlocked || !userInDB.confirmed)) {
        return false;
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.role = user.role;
        token.userid = user.id;
      }
      const userInDB = await prisma.user.findUnique({ where: { id: user?.id || (token.userid as string) } });

      if (userInDB && !userInDB?.roleId) {
        await prisma.user.update({
          where: { id: userInDB.id },
          data: {
            role: { connect: { name: 'USER' } }
          }
        });
      }

      if (userInDB && !userInDB?.confirmed && account?.provider === 'google') {
        await prisma.user.update({
          where: { id: userInDB.id },
          data: {
            confirmed: true,
            emailVerified: new Date()
          }
        });
      }

      return token;
    },
    async session({ session, user, token }) {
      if (session.user) {
        const userId = user?.id || (token?.userid as string);
        const dbUser = await prisma.user.findUniqueOrThrow({ where: { id: userId }, include: { role: true } });
        session.user.id = dbUser.id;
        session.user.role = dbUser.role;
        session.user.isBlocked = dbUser.isBlocked ?? false;
        session.user.confirmed = dbUser.confirmed ?? false;
      }
      return session;
    }
  },
  adapter: PrismaAdapter(prisma),
  providers: [
    CredentialsProvider({
      id: 'tokenRtve',
      name: 'tokenRtve',
      credentials: {
        token: { label: 'token', type: 'text' }
      },
      authorize: async (credentials) => {
        try {
          if (!credentials?.token) throw new Error('No token provided');
          const { data, error } = decodeTokenWithCerts(credentials.token);

          if (error) {
            throw new Error(error);
          }
          if (!verifyTokenRtve(data)) {
            throw new Error('Invalid token');
          }
          const formattedUser = formatPayloadRtve(data);
          const { user } = await sessionUserRtve(formattedUser);
          if (!user) {
            throw new Error('User not found');
          }
          return user;
        } catch (error: any) {
          console.error('Authorization error:', error.message);
          throw new Error(error.message);
        }
      }
    }),
    CredentialsProvider({
      id: 'tokenBpd',
      name: 'tokenBpd',
      credentials: {
        token: { label: 'token', type: 'text' }
      },
      authorize: async (credentials) => {
        try {
          if (!credentials?.token) throw new Error('No token provided');

          const { payload, signature } = decodeToken(credentials.token);
          if (!verifyTokenHmac({ payload, signature }, env.HMAC_KEY_BPD ?? '')) {
            throw new Error('Invalid token');
          }
          const formattedUser = formatPayloadBpd(payload);
          const { user } = await sessionUserBpd(formattedUser);
          if (!user) {
            throw new Error('User not found');
          }
          return user;
        } catch (error: any) {
          console.error('Authorization error:', error.message);
          throw new Error(`Authorization failed: ${(error.message as string) ?? ''}`);
        }
      }
    }),
    CredentialsProvider({
      id: 'saml',
      name: 'SAML',
      credentials: {},
      authorize: async ({ samlBody }: any) => {
        samlBody = JSON.parse(decodeURIComponent(samlBody as string));
        const postAssert = (identityProvider: IdentityProvider, samlBody: any) =>
          new Promise((resolve, reject) => {
            serviceProvider.post_assert(identityProvider, { request_body: samlBody }, (error, response) => {
              if (error) {
                reject(error);
              }
              resolve(response);
            });
          });

        try {
          const { user } = (await postAssert(identityProvider, samlBody)) as {
            user: samlUser | SAMLAttributesSantalucia | samlUserHackia | samlUserRepsol;
          };

          console.log(user);

          let userFound;
          switch (env.NEXT_PUBLIC_CONFIG_CLIENT) {
            case 'universe_hackia':
              userFound = await createUserHackiaWithSSO(user as samlUserHackia);
              break;
            case 'universe_uc3m':
              userFound = await createUserUc3mWithSSO(user as samlUser);
              break;
            case 'universe_santalucia':
              userFound = await createUserSantaLuciaWithSSO(user as SAMLAttributesSantalucia);
              break;
            case 'universe_repsol':
              userFound = await createUserRepsolWithSSO(user as samlUserRepsol);
              break;
            case 'universe_bpd':
              userFound = await createUserBpdWithSSO(user as samlUserBpd);
              break;
            default:
              console.error('Cliente no reconocido');
              return null;
          }

          console.log(userFound);

          return userFound;
        } catch (error) {
          console.error(error);
          return null;
        }
      }
    }),
    GoogleProvider({
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET
    }),
    AzureProvider({
      clientId: env.AZURE_CLIENT_ID,
      clientSecret: env.AZURE_CLIENT_SECRET,
      tenantId: env.AZURE_TENANT_ID
    }),
    EmailProvider({
      server: env.EMAIL_SERVER,
      from: env.EMAIL_FROM
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', placeholder: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        const loginType = settings.login.type || 'email';

        let userFound;

        if (loginType === 'email') {
          userFound = await prisma.user.findUnique({
            where: {
              email: credentials?.email
            },
            include: {
              role: true
            }
          });
        } else if (loginType === 'username') {
          userFound = await prisma.user.findFirst({
            where: {
              name: {
                equals: credentials?.email,
                mode: 'insensitive'
              }
            },
            include: {
              role: true
            }
          });
        } else {
          throw new Error('Invalid login type configuration');
        }

        if (userFound?.isSSO) throw new Error('userIsSSO');

        if (!userFound || !credentials || !userFound.salt) throw new Error('userNotFound');
        const salt = userFound.salt;

        const matchPassword = comparePasswords(credentials?.password, userFound.password ?? '', salt);

        if (!matchPassword) throw new Error('notmatchPassword');

        if (!userFound?.confirmed) throw new Error('userConfirmad');

        return userFound;
      }
    })

    /**
     * ...add more providers here.
     *
     * Most other providers require a bit more work than the Discord provider. For example, the
     * GitHub provider requires you to add the `refresh_token_expires_in` field to the Account
     * model. Refer to the NextAuth.js docs for the provider you want to use. Example:
     *
     * @see https://next-auth.js.org/providers/github
     */
  ],
  session: {
    strategy: 'jwt',
    maxAge: sessionCookies
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: "strict",
      },
    },
  },
  pages: {
    signIn: '/login'
  },
  secret: env.NEXTAUTH_SECRET
};

/**
 * Wrapper for `getServerSession` so that you don't need to import the `authOptions` in every file.
 *
 * @see https://next-auth.js.org/configuration/nextjs
 */
export const getServerAuthSession = (ctx: { req: GetServerSidePropsContext['req']; res: GetServerSidePropsContext['res'] }) => {
  return getServerSession(ctx.req, ctx.res, authOptions);
};
