/* eslint-disable @typescript-eslint/no-non-null-assertion */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { type GetServerSidePropsContext } from 'next';
import { getServerSession, type NextAuthOptions, type DefaultSession } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import OssoProvider from "next-auth/providers/osso";
import EmailProvider from 'next-auth/providers/email';
import AzureProvider from 'next-auth/providers/azure-ad';
import BoxyHQSAMLProvider from "next-auth/providers/boxyhq-saml"
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { env } from '@/env.mjs';
import { prisma } from '@/server/db';
import { RoleName, type Role } from '@prisma/client';
import { comparePasswords } from '@/utils/passwordHash/passwordUtils';
import { get } from '@vercel/edge-config';
import type { EdgeConfig } from '@/types/edge_config';
import fs from 'fs'
import { identityProvider } from '@/utils/identityProvider'
import { serviceProvider } from "@/utils/serviceProvider";
import { type IdentityProvider } from 'saml2-js';

/**
 * BoxyHQSAMLProvider({
      authorization: { params: { SAMLRequest: 'fZFRT4MwEMe/Cm99ggIDtzVAQraYLJnGbOqDL6aWI2tSWuy1ot9eYDHOh5nc0+V3v/v3WiDvVM9q7076AO8e0AU1Ilgnjd4Yjb4DewT7IQU8HfYlOTnXI6N0GIbIedk0wDECpJOHcoEk2I4Oqfkk+MVbjJBrx5UXkk88b1qkCikJdtuSvIJYr/N4wcMWljzM4C0P1/HNOmzyVbZcLZKUZ8mIInrYaXSjqiRpnGZhPFb+mGRskbE0eyHBM1icV6dRTILPTmlkU7iSeKuZ4SiRad4BMifYsb7bsxFk/OfNlyP9/zO9Nc4Io0hVTDSb09nqyoUKegkV57vfj9Ld9sEoKb6CWikzbCxwByVx1gMJbo3tuLseI4mSuSObsJ1R5jX2IGQroSG0Oi/9+7/VNw==' } },
      issuer: `https://fs.santalucia.es/adfs/ls`,
      clientId: 'dummy',
      clientSecret: 'dummy',
      httpOptions: {
        timeout: 30000,
      },
    }),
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

interface userssss {
  email: string;
  name: string;


}


const settings = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;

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
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.userid = user.id;
      }
      const userInDB = await prisma.user.findUnique({ where: { id: user?.id || token.userid as string } });
    
      if (userInDB && !userInDB?.roleId) {
        await prisma.user.update({
          where: { id: userInDB.id },
          data: {
            role: { connect: { name: 'USER' } },
          },
        });
      }
    
      if (userInDB && !userInDB?.confirmed && userInDB.isSSO) {
        await prisma.user.update({
          where: { id: userInDB.id },
          data: {
            confirmed: true,
            emailVerified: new Date(),
          },
        });
      }
      return token;
    },
    async session({ session, user, token}) {
      if (session.user) {
        const userId = user?.id || token?.userid as string;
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
      id: 'saml',
      name: 'SAML',
      credentials: {},
      authorize: async ({ samlBody } : any) => {
        samlBody = JSON.parse(decodeURIComponent(samlBody as string));
        const postAssert = (identityProvider: IdentityProvider, samlBody: any) =>
          new Promise((resolve, reject) => {
            serviceProvider.post_assert(
              identityProvider,
              { request_body: samlBody },
              (error, response) => {
                if (error) {
                  reject(error);
                }
                resolve(response);
              }
            );
          });
    
        try {
          const { user } = await postAssert(identityProvider, samlBody) as { user: userssss};
          // Asegurarse de extraer los valores correctamente del array
          
          // Devolver un objeto de usuario adecuado para NextAuth
          const roleUser = await prisma.role.findFirst({ where: { name: RoleName.USER } });

          const createUser = await prisma.user.create({
            data: {
              email: user.email,
              name:  user.name,
              roleId: roleUser?.id
            },include: {
              role: true
            }
          })

          return createUser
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
    BoxyHQSAMLProvider({
      authorization: { params: { SAMLRequest: env.SAMLREQUEST_CLIENT } },
      issuer: env.NEXTAUTH_ISSUER ?? 'https://',
      clientId: 'dummy',
      clientSecret: 'dummy',
      httpOptions: {
        timeout: 30000,
        cert: fs.readFileSync('src/config/certs/universe-rtve/rtve-private.pem')
        //key: fs.readFileSync('server_key.pem')
      },
    }),
    OssoProvider({
     issuer: env.NEXTAUTH_ISSUER ?? 'https://',
     authorization: { params: { SAMLRequest: env.SAMLREQUEST_CLIENT, PartnerSpId: env.PARTNERSPID}},
     clientId: 'dummy',
     clientSecret: 'dummy'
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
        password: { label: 'Password', type: 'password' },
        type: { label: 'type', type: 'text' }
      },
      async authorize(credentials) {
        const settings = await get(env.NEXT_PUBLIC_CONFIG_CLIENT) as EdgeConfig;
  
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

        if (userFound && userFound.isSSO && credentials?.type === 'token') {
          return userFound;
        }

        if(userFound?.isSSO) throw new Error('userIsSSO');
        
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
  pages: {
    signIn: '/'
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
