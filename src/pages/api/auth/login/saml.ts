/* eslint-disable @typescript-eslint/restrict-template-expressions */
/* eslint-disable import/no-anonymous-default-export */
import type { NextApiRequest, NextApiResponse } from "next";
import { identityProvider } from '@/utils/identityProvider';
import { serviceProvider } from "@/utils/serviceProvider";
import { type IdentityProvider } from "saml2-js";
import { env } from "@/env.mjs";

export default async (req: NextApiRequest, res: NextApiResponse) => {
    if (req.method === "POST") {
        try {
            const response = await fetch(`${env.NEXTAUTH_URL}/api/auth/csrf`);
            if (!response.ok) {
                throw new Error('Respuesta de red no fue ok.');
            }
            const data = await response.json() as { csrfToken: string }; // Asumiendo que el JSON tiene esta forma
            const headers = response.headers;

            const csrfToken = data.csrfToken;
            const encodedSAMLBody = encodeURIComponent(JSON.stringify(req.body));

            const setCookieHeader = headers.get('set-cookie') ?? "";

            res.setHeader("set-cookie", setCookieHeader);
            return res.send(
              `<html>
                <body>
                  <form action="/api/auth/callback/saml" method="POST">
                    <input type="hidden" name="csrfToken" value="${csrfToken}"/>
                    <input type="hidden" name="samlBody" value="${encodedSAMLBody}"/>
                  </form>
                  <script>
                    document.forms[0].submit();
                  </script>
                </body>
              </html>`
            );
            
        } catch (error) {
            console.error('Error en la solicitud:', error);
            res.status(500).send("Error interno del servidor");
        }
    }


    const createLoginRequestUrl = (identityProvider: IdentityProvider, options = {}) =>
        new Promise((resolve, reject) => {
          serviceProvider.create_login_request_url(
            identityProvider,
            options,
            (error, loginUrl: string) => {
              if (error) {
                reject(error);
              }
              resolve(loginUrl);
            }
          );
        });
    
      try {
        const loginUrl = await createLoginRequestUrl(identityProvider);
        const partnerSpId = env.PARTNERSPID ? encodeURIComponent(env.PARTNERSPID) : null;

        const loginUrlWithPartnerSpId = partnerSpId ? `${loginUrl}&PartnerSpId=${partnerSpId}` : loginUrl;
        
        return res.redirect(loginUrlWithPartnerSpId as string);
      } catch (error) {
        console.error(error);
        return res.status(500).send("Unexpected System Error");
      }
}
