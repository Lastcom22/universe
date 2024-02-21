import { getAll } from '@vercel/edge-config';
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const config = await getAll();

  res.status(200).json(config);
}