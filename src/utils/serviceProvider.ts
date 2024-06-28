import { env } from "@/env.mjs";
import { ServiceProvider } from "saml2-js";

const SSO_SP_KEY = env.SSO_SP_KEY?.replace(/\\n/g, '\n');
const SSO_SP_CERT = env.SSO_SP_CERT?.replace(/\\n/g, '\n');

export const serviceProvider = new ServiceProvider({
  entity_id: env.ENTITY_ID ?? '',
  private_key: SSO_SP_KEY ?? '',
  certificate: SSO_SP_CERT ?? '',
  assert_endpoint: env.ASSERT_ENDPOINT ?? '',
  allow_unencrypted_assertion: true,
  auth_context: { comparison: "exact", class_refs: ["urn:oasis:names:tc:SAML:1.0:am:password"] },
  nameid_format: 'urn:oasis:names:tc:SAML:2.0:nameid-format:transient'
});
