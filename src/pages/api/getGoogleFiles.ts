import type { NextApiRequest, NextApiResponse } from 'next';
import { getBucketFiles } from '@/utils/google-cloud-storage/gcs';
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
	const files =  await getBucketFiles();
	console.log({files});
	res.status(200).send(files)
}