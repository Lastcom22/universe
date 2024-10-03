import { prisma } from '@/server/db';
import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'fs';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const superData = await prisma.pageItemToTranslation.findMany();

  fs.writeFileSync('./prisma/data/pageItemToTranslation.json', JSON.stringify(superData));

  res.send('');
}
