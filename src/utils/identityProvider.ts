/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import fs from "fs";
import { IdentityProvider } from "saml2-js";
import { type IdentityProviderOptions } from "saml2-js";

// Extiende los tipos existentes si es necesario
export interface ExtendedIdentityProviderOptions extends IdentityProviderOptions {
  sso_login_url: string;  // URL del servicio de SSO
  certificates: string[]; // Array de certificados como strings
}


export const identityProvider = new IdentityProvider({
  sso_login_url: "https://login.uc3m.es/index.php/SAML2/SSOService.php",
  sso_logout_url: "https://login.uc3m.es/index.php/SAML2/SLOService.php",
  certificates: [
    fs.readFileSync("src/config/certs/universe-uc3m/idp_key.pem", { encoding: "utf-8" }) 
  ]
} as ExtendedIdentityProviderOptions);


