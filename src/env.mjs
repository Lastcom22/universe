import { z } from 'zod';

/**
 * Specify your server-side environment variables schema here. This way you can ensure the app isn't
 * built with invalid env vars.
 */
const server = z.object({
  DATABASE_URL: z.string().url(),
  NODE_ENV: z.enum(['development', 'test', 'production']),
  NEXTAUTH_SECRET: process.env.NODE_ENV === 'production' ? z.string().min(1) : z.string().min(1).optional(),
  HOSTNAME_URL: z.string(),
  NEXTAUTH_URL: z.preprocess(
    // This makes Vercel deployments not fail if you don't set NEXTAUTH_URL
    // Since NextAuth.js automatically uses the VERCEL_URL if present
    (str) => process.env.VERCEL_URL ?? str,
    // VERCEL_URL doesn't include `https` so it cant be validated as a URL
    process.env.VERCEL ? z.string().min(1) : z.string().url()
  ),
  HMAC_KEY_BPD: z.string().optional(),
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
  SMTP_PASSWORD: z.string(),

  POSTMARK_API_KEY: z.string().optional(),
  USE_SMTP: z.string().optional(),

  NOTIFICATIONS_DISABLED: z.string().optional(),

  SSO_IDP_KEY: z.string().optional(),
  SSO_SP_KEY: z.string().optional(),
  SSO_SP_CERT: z.string().optional(),
  SSO_LOGIN_URL: z.string().optional(),
  SSO_LOGOUT_URL: z.string().optional(),
  ENTITY_ID: z.string().optional(),
  ASSERT_ENDPOINT: z.string().optional(),
  PARTNERSPID: z.string().optional()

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
  NEXT_PUBLIC_SECONDARY_DARK: z.string(),

  NEXT_PUBLIC_TERTIARY: z.string(),

  NEXT_PUBLIC_BODY: z.string(),

  NEXT_PUBLIC_HEADER_COLOR: z.string().optional(),

  NEXT_PUBLIC_LINE_HEADER_COLOR: z.string().optional(),

  NEXT_PUBLIC_LOGO_FOOTER: z.string().optional(),
  NEXT_PUBLIC_LOGO_FOOTER_SECONDARY: z.string().optional(),
  NEXT_PUBLIC_LOGO_HEADER: z.string(),
  NEXT_PUBLIC_FAVICON: z.string(),
  NEXT_PUBLIC_HEADER_WRAPPER: z.string().optional(),
  NEXT_PUBLIC_CICLE_LIFE_COLOR: z.string(),

  //lang
  NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE: z.string(),

  //zoneTime
  NEXT_PUBLIC_CONFIG_ZONETIME: z.string(),

  //client
  NEXT_PUBLIC_CONFIG_CLIENT: z.string()
});

/**
 * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
 * middlewares) or client-side so we need to destruct manually.
 *
 * @type {Record<keyof z.infer<typeof server> | keyof z.infer<typeof client>, string | undefined>}
 */
const processEnv = {
  SSO_IDP_KEY: process.env.SSO_IDP_KEY,
  SSO_SP_KEY: process.env.SSO_SP_KEY,
  SSO_SP_CERT: process.env.SSO_SP_CERT,
  SSO_LOGIN_URL: process.env.SSO_LOGIN_URL,
  SSO_LOGOUT_URL: process.env.SSO_LOGOUT_URL,
  ENTITY_ID: process.env.ENTITY_ID,
  ASSERT_ENDPOINT: process.env.ASSERT_ENDPOINT,
  PARTNERSPID: process.env.PARTNERSPID,

  HMAC_KEY_BPD: process.env.HMAC_KEY_BPD,

  DATABASE_URL: process.env.DATABASE_URL,
  NODE_ENV: process.env.NODE_ENV,
  NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
  NEXTAUTH_URL: process.env.NEXTAUTH_URL,
  HOSTNAME_URL: process.env.HOSTNAME_URL,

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
  NOTIFICATIONS_DISABLED: process.env.NOTIFICATIONS_DISABLED,
  POSTMARK_API_KEY: process.env.POSTMARK_API_KEY,
  USE_SMTP: process.env.USE_SMTP,
  // NEXT_PUBLIC_CLIENTVAR: process.env.NEXT_PUBLIC_CLIENTVAR,

  //public
  NEXT_PUBLIC_PRIMARY: process.env.NEXT_PUBLIC_PRIMARY,
  NEXT_PUBLIC_PRIMARY_DARK: process.env.NEXT_PUBLIC_PRIMARY_DARK,
  NEXT_PUBLIC_SECONDARY: process.env.NEXT_PUBLIC_SECONDARY,
  NEXT_PUBLIC_SECONDARY_DARK: process.env.NEXT_PUBLIC_SECONDARY_DARK,
  NEXT_PUBLIC_TERTIARY: process.env.NEXT_PUBLIC_TERTIARY,
  NEXT_PUBLIC_BODY: process.env.NEXT_PUBLIC_BODY,
  NEXT_PUBLIC_HEADER_COLOR: process.env.NEXT_PUBLIC_HEADER_COLOR,
  NEXT_PUBLIC_LINE_HEADER_COLOR: process.env.NEXT_PUBLIC_LINE_HEADER_COLOR,
  NEXT_PUBLIC_CICLE_LIFE_COLOR: process.env.NEXT_PUBLIC_CICLE_LIFE_COLOR,

  NEXT_PUBLIC_LOGO_FOOTER: process.env.NEXT_PUBLIC_LOGO_FOOTER,
  NEXT_PUBLIC_LOGO_FOOTER_SECONDARY: process.env.NEXT_PUBLIC_LOGO_FOOTER_SECONDARY,
  NEXT_PUBLIC_LOGO_HEADER: process.env.NEXT_PUBLIC_LOGO_HEADER,
  NEXT_PUBLIC_FAVICON: process.env.NEXT_PUBLIC_FAVICON,
  NEXT_PUBLIC_HEADER_WRAPPER: process.env.NEXT_PUBLIC_HEADER_WRAPPER,

  //lang
  NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE: process.env.NEXT_PUBLIC_CONFIG_DEFAULT_INTERFACE_LANGUAGE,

  //zonetime
  NEXT_PUBLIC_CONFIG_ZONETIME: process.env.NEXT_PUBLIC_CONFIG_ZONETIME,

  //client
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
