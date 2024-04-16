import fs from "fs";
import { ServiceProvider } from "saml2-js";

export const serviceProvider = new ServiceProvider({
  entity_id: "https://ideasestrategia.uc3m.es/sp/2024",
  private_key: fs.readFileSync("src/config/certs/universe-uc3m/key.pem").toString(),
  certificate: fs.readFileSync("src/config/certs/universe-uc3m/cert.pem").toString(),
  assert_endpoint: "https://ideasestrategia.uc3m.es/api/auth/login/saml",
  allow_unencrypted_assertion: true,
  auth_context: { comparison: "exact", class_refs: ["urn:oasis:names:tc:SAML:1.0:am:password"] },
  nameid_format: 'urn:oasis:names:tc:SAML:2.0:nameid-format:transient'
});
