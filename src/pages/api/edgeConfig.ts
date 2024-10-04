import { get } from '@vercel/edge-config';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { client } = req.body as { client: string };

  const config = await get(client);

  res.status(200).json(config);
}
