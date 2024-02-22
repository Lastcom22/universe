import { z } from 'zod';

/**
 * Specify your server-side environment variables schema here. This way you can ensure the app isn't
 * built with invalid env vars.
 */
const server = z.object({
  POSTGRES_PRISMA_URL: z.string().url(),
  POSTGRES_URL_NON_POOLING: z.string().url(),
  NODE_ENV: z.enum(['development', 'test', 'production']),
  NEXTAUTH_SECRET: process.env.NODE_ENV === 'production' ? z.string().min(1) : z.string().min(1).optional(),
  NEXTAUTH_URL: z.preprocess(
    // This makes Vercel deployments not fail if you don't set NEXTAUTH_URL
    // Since NextAuth.js automatically uses the VERCEL_URL if present.
    (str) => process.env.VERCEL_URL ?? str,
    // VERCEL_URL doesn't include `https` so it cant be validated as a URL
    process.env.VERCEL ? z.string().min(1) : z.string().url()
  ),
  // Add `.min(1) on ID and SECRET if you want to make sure they're not empty
  GOOGLE_CLIENT_ID: z.string(),
  GOOGLE_CLIENT_SECRET: z.string(),
  AZURE_CLIENT_ID: z.string(),
  AZURE_CLIENT_SECRET: z.string(),
  AZURE_TENANT_ID: z.string(),
  EMAIL_SERVER: z.string(),
  EMAIL_FROM: z.string(),
  GCS_BUCKET_NAME: z.string(),

  GCS_CREDENTIALS: z.string().optional(),
  GS_CREDS_TYPE: z.string().optional(),
  GS_CREDS_PROJECT_ID: z.string().optional(),
  GS_CREDS_PRIVATE_KEY: z.string().optional(),
  GS_CREDS_CLIENT_EMAIL: z.string().optional(),
  GS_CREDS_CLIENT_ID: z.string().optional(),
  GS_CREDS_FROM_FILE: z.string(),

  SMTP_HOST: z.string(),
  SMTP_PORT: z.string(),
  SMTP_SECURE: z.string(),
  SMTP_USER: z.string(),
  SMTP_PASSWORD: z.string()
});

/**
 * Specify your client-side environment variables schema here. This way you can ensure the app isn't
 * built with invalid env vars. To expose them to the client, prefix them with `NEXT_PUBLIC_`.
 */
const client = z.object({
  // NEXT_PUBLIC_CLIENTVAR: z.string().min(1),
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: z.string(),

  NEXT_PUBLIC_MUI_LICENCE: z.string(),
  NEXT_PUBLIC_PRIMARY: z.string(),
  NEXT_PUBLIC_PRIMARY_DARK: z.string(),

  NEXT_PUBLIC_SECONDARY: z.string(),

  NEXT_PUBLIC_TERTIARY: z.string(),

  NEXT_PUBLIC_LOGO_FOOTER: z.string(),
  NEXT_PUBLIC_LOGO_HEADER: z.string(),
  NEXT_PUBLIC_FAVICON: z.string(),
  NEXT_PUBLIC_HEADER_WRAPPER: z.string().optional(),

  //config

  NEXT_PUBLIC_CONFIG_LOGIN_TYPE: z.string(),
  NEXT_PUBLIC_CONFIG_INNOVATION_PORTAL_PUBLIC_ACCESS: z.string(),
  NEXT_PUBLIC_CONFIG_DISABLED_ROOMS: z.string(),
  NEXT_PUBLIC_CONFIG_SHOW_EVALUATIONS_IN_IDEAS: z.string(),
  NEXT_PUBLIC_CONFIG_MULTILANGUAGE: z.string(),
  NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE: z.string(),
  NEXT_PUBLIC_CONFIG_CONPLAINTS_ENABLED_FOR_USERS: z.string(),
  NEXT_PUBLIC_CONFIG_SEND_TO_FRIEND: z.string(),
  NEXT_PUBLIC_CONFIG_PASSWORD_VALIDATION_CHAR: z.string(),
  NEXT_PUBLIC_CONFIG_GOOGLE_TRANSLATIONS: z.string(),
  NEXT_PUBLIC_CONFIG_SESSION_COOKIES_EXPIRES: z.string().optional(),
  NEXT_PUBLIC_CONFIG_AUTHENTICATE_WITH_CLEAN_LAYOUT: z.string(),
  NEXT_PUBLIC_CONFIG_ALLOW_AUTOVOTES: z.string(),
  NEXT_PUBLIC_CONFIG_IDEAS_PER_PAGE: z.string(),
  NEXT_PUBLIC_CONFIG_USER_PER_PAGE: z.string(),
  NEXT_PUBLIC_CONFIG_SHOW_LOCATIONS: z.string(),
  NEXT_PUBLIC_CONFIG_READONLY_LOGIN_FIELD_IN_PROFILE: z.string(),
  NEXT_PUBLIC_CONFIG_READONLY_NAME_AND_LASTNAME_IN_PROFILE: z.string(),
  NEXT_PUBLIC_CONFIG_READONLY_LOCATION_IN_PROFILE: z.string(),



  NEXT_PUBLIC_CONFIG_CLIENT: z.string()
});

/**
 * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
 * middlewares) or client-side so we need to destruct manually.
 *
 * @type {Record<keyof z.infer<typeof server> | keyof z.infer<typeof client>, string | undefined>}
 */
const processEnv = {
  POSTGRES_PRISMA_URL: process.env.POSTGRES_PRISMA_URL,
  POSTGRES_URL_NON_POOLING: process.env.POSTGRES_URL_NON_POOLING,
  NODE_ENV: process.env.NODE_ENV,
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
  NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  AZURE_CLIENT_ID: process.env.AZURE_CLIENT_ID,
  AZURE_CLIENT_SECRET: process.env.AZURE_CLIENT_SECRET,
  AZURE_TENANT_ID: process.env.AZURE_TENANT_ID,
  EMAIL_SERVER: process.env.EMAIL_SERVER,
  EMAIL_FROM: process.env.EMAIL_FROM,
  NEXT_PUBLIC_MUI_LICENCE: process.env.NEXT_PUBLIC_MUI_LICENCE,
  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  GCS_BUCKET_NAME: process.env.GCS_BUCKET_NAME,
  GCS_CREDENTIALS: process.env.GCS_CREDENTIALS,
  GS_CREDS_TYPE: process.env.GS_CREDS_TYPE,
  GS_CREDS_PROJECT_ID: process.env.GS_CREDS_PROJECT_ID,
  GS_CREDS_PRIVATE_KEY: process.env.GS_CREDS_PRIVATE_KEY,
  GS_CREDS_CLIENT_EMAIL: process.env.GS_CREDS_CLIENT_EMAIL,
  GS_CREDS_CLIENT_ID: process.env.GS_CREDS_CLIENT_ID,
  GS_CREDS_FROM_FILE: process.env.GS_CREDS_FROM_FILE,
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: process.env.SMTP_PORT,
  SMTP_SECURE: process.env.SMTP_SECURE,
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASSWORD: process.env.SMTP_PASSWORD,
  // NEXT_PUBLIC_CLIENTVAR: process.env.NEXT_PUBLIC_CLIENTVAR,

  //public
  NEXT_PUBLIC_PRIMARY: process.env.NEXT_PUBLIC_PRIMARY,
  NEXT_PUBLIC_PRIMARY_DARK: process.env.NEXT_PUBLIC_PRIMARY_DARK,
  NEXT_PUBLIC_SECONDARY: process.env.NEXT_PUBLIC_SECONDARY,
  NEXT_PUBLIC_TERTIARY: process.env.NEXT_PUBLIC_TERTIARY,

  NEXT_PUBLIC_LOGO_FOOTER:  process.env.NEXT_PUBLIC_LOGO_FOOTER,
  NEXT_PUBLIC_LOGO_HEADER:  process.env.NEXT_PUBLIC_LOGO_HEADER,
  NEXT_PUBLIC_FAVICON: process.env.NEXT_PUBLIC_FAVICON,
  NEXT_PUBLIC_HEADER_WRAPPER: process.env.NEXT_PUBLIC_HEADER_WRAPPER,

  //config
  NEXT_PUBLIC_CONFIG_LOGIN_TYPE: process.env.NEXT_PUBLIC_CONFIG_LOGIN_TYPE,
  NEXT_PUBLIC_CONFIG_INNOVATION_PORTAL_PUBLIC_ACCESS: process.env.NEXT_PUBLIC_CONFIG_INNOVATION_PORTAL_PUBLIC_ACCESS,
  NEXT_PUBLIC_CONFIG_DISABLED_ROOMS: process.env.NEXT_PUBLIC_CONFIG_DISABLED_ROOMS,
  NEXT_PUBLIC_CONFIG_SHOW_EVALUATIONS_IN_IDEAS: process.env.NEXT_PUBLIC_CONFIG_SHOW_EVALUATIONS_IN_IDEAS,
  NEXT_PUBLIC_CONFIG_MULTILANGUAGE: process.env.NEXT_PUBLIC_CONFIG_MULTILANGUAGE,
  NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE: process.env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE,
  NEXT_PUBLIC_CONFIG_CONPLAINTS_ENABLED_FOR_USERS: process.env.NEXT_PUBLIC_CONFIG_CONPLAINTS_ENABLED_FOR_USERS,
  NEXT_PUBLIC_CONFIG_SEND_TO_FRIEND: process.env.NEXT_PUBLIC_CONFIG_SEND_TO_FRIEND,
  NEXT_PUBLIC_CONFIG_PASSWORD_VALIDATION_CHAR: process.env.NEXT_PUBLIC_CONFIG_PASSWORD_VALIDATION_CHAR,
  NEXT_PUBLIC_CONFIG_GOOGLE_TRANSLATIONS: process.env.NEXT_PUBLIC_CONFIG_GOOGLE_TRANSLATIONS,
  NEXT_PUBLIC_CONFIG_SESSION_COOKIES_EXPIRES: process.env.NEXT_PUBLIC_CONFIG_SESSION_COOKIES_EXPIRES,
  NEXT_PUBLIC_CONFIG_AUTHENTICATE_WITH_CLEAN_LAYOUT: process.env.NEXT_PUBLIC_CONFIG_AUTHENTICATE_WITH_CLEAN_LAYOUT,
  NEXT_PUBLIC_CONFIG_ALLOW_AUTOVOTES: process.env.NEXT_PUBLIC_CONFIG_ALLOW_AUTOVOTES,
  NEXT_PUBLIC_CONFIG_IDEAS_PER_PAGE: process.env.NEXT_PUBLIC_CONFIG_IDEAS_PER_PAGE,
  NEXT_PUBLIC_CONFIG_USER_PER_PAGE: process.env.NEXT_PUBLIC_CONFIG_USER_PER_PAGE,
  NEXT_PUBLIC_CONFIG_SHOW_LOCATIONS: process.env.NEXT_PUBLIC_CONFIG_SHOW_LOCATIONS,
  NEXT_PUBLIC_CONFIG_READONLY_LOGIN_FIELD_IN_PROFILE: process.env.NEXT_PUBLIC_CONFIG_READONLY_LOGIN_FIELD_IN_PROFILE,
  NEXT_PUBLIC_CONFIG_READONLY_NAME_AND_LASTNAME_IN_PROFILE: process.env.NEXT_PUBLIC_CONFIG_READONLY_NAME_AND_LASTNAME_IN_PROFILE,
  NEXT_PUBLIC_CONFIG_READONLY_LOCATION_IN_PROFILE: process.env.NEXT_PUBLIC_CONFIG_READONLY_LOCATION_IN_PROFILE,
  


  NEXT_PUBLIC_CONFIG_CLIENT: process.env.NEXT_PUBLIC_CONFIG_CLIENT
};

// Don't touch the part below
// --------------------------

const merged = server.merge(client);

/** @typedef {z.input<typeof merged>} MergedInput */
/** @typedef {z.infer<typeof merged>} MergedOutput */
/** @typedef {z.SafeParseReturnType<MergedInput, MergedOutput>} MergedSafeParseReturn */

let env = /** @type {MergedOutput} */ (process.env);

if (!!process.env.SKIP_ENV_VALIDATION == false) {
  const isServer = typeof window === 'undefined';

  const parsed = /** @type {MergedSafeParseReturn} */ (
    isServer
      ? merged.safeParse(processEnv) // on server we can validate all env vars
      : client.safeParse(processEnv) // on client we can only validate the ones that are exposed
  );

  if (parsed.success === false) {
    console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid environment variables');
  }

  env = new Proxy(parsed.data, {
    get(target, prop) {
      if (typeof prop !== 'string') return undefined;
      // Throw a descriptive error if a server-side env var is accessed on the client
      // Otherwise it would just be returning `undefined` and be annoying to debug
      if (!isServer && !prop.startsWith('NEXT_PUBLIC_'))
        throw new Error(
          process.env.NODE_ENV === 'production'
            ? '❌ Attempted to access a server-side environment variable on the client'
            : `❌ Attempted to access server-side environment variable '${prop}' on the client`
        );
      return target[/** @type {keyof typeof target} */ (prop)];
    }
  });
}

export { env };
