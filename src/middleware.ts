import { withAuth } from "next-auth/middleware";
import { env } from '@/env.mjs';

export default withAuth(
  async function middleware(req) {
    const token = req.nextauth.token;

    if (token?.email) {
      await fetch(`${env.HOSTNAME_URL}/api/lastConnection`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: req.headers.get("cookie") || "",
        }
      });
    }
  },
);

export const config = {
  matcher: ["/", "/ideas/:path*"],
};
