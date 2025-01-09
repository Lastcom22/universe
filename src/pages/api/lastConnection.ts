import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/server/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();
  const { getServerAuthSession } = await import('@/server/auth');
  const session = await getServerAuthSession({ req, res });

  if (!session?.user?.email) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    await prisma.user.update({
      where: { email: session.user.email },
      data: { lastConnectionAt: new Date() }
    });
    res.status(200).json({ message: "Last connection updated" });
  } catch (error) {
    console.error("Error updating last connection:", error);
    res.status(500).json({ error: "Failed to update connection" });
  }
}