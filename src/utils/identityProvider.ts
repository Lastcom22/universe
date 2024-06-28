/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { env } from "@/env.mjs";
import { IdentityProvider } from "saml2-js";
import { type IdentityProviderOptions } from "saml2-js";

// Extiende los tipos existentes si es necesario
export interface ExtendedIdentityProviderOptions extends IdentityProviderOptions {
  sso_login_url: string;  // URL del servicio de SSO
  certificates: string[]; // Array de certificados como strings
}

const SSO_IDP_KEY = env.SSO_IDP_KEY?.replace(/\\n/g, '\n');

export const identityProvider = new IdentityProvider({
  sso_login_url: env.SSO_LOGIN_URL,
  sso_logout_url: env.SSO_LOGOUT_URL,
  certificates: [SSO_IDP_KEY]
} as ExtendedIdentityProviderOptions);


