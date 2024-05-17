import { type GetSignedUrlConfig, Storage, type Bucket } from '@google-cloud/storage';
import type { NextApiRequest, NextApiResponse } from 'next';
import { env } from '@/env.mjs';
import { v4 as uuidv4 } from 'uuid';

const generateUniqueFilename = (originalFilename: string | undefined) => {
    if (!originalFilename) {
      return uuidv4();
    }
    
    const nameParts = originalFilename.split('.');
    const extension = nameParts.pop(); 
    const baseName = nameParts.join('.'); 
    
    const uniqueName = `${baseName}-${uuidv4()}`;
    return extension ? `${uniqueName}.${extension}` : uniqueName;
  };


const initBucket = () => {
  let alreadyInit = false;
  let bucket: Bucket | null = null;
  const CREDS_PRIVATE_KEY = env.GS_CREDS_PRIVATE_KEY?.replace(/\\n/g, '\n');
  return () => {
    if (!alreadyInit) {
      const storage = new Storage(
        env.GS_CREDS_FROM_FILE === 'true'
          ? {
              keyFilename: env.GCS_CREDENTIALS
            }
          : {
              projectId: env.GS_CREDS_PROJECT_ID,
              credentials: {
                type: env.GS_CREDS_TYPE,
                private_key: CREDS_PRIVATE_KEY,
                client_email: env.GS_CREDS_CLIENT_EMAIL,
                client_id: env.GS_CREDS_CLIENT_ID
              }
            }
      );

      bucket = storage.bucket(env.GCS_BUCKET_NAME);
      alreadyInit = true;
    }
    return bucket;
  };
};
const getBucket = initBucket();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.status(405).send('Method Not Allowed');
    return;
  }

  const bucket = getBucket();

  if (!bucket) {
    throw new Error('No bucket configured');
  }
  
  const uniqueFilename = generateUniqueFilename(req.query.fileName as string);

  const options = {
    version: 'v4',
    action: 'write',
    expires: Date.now() + 15 * 60 * 1000,
    contentType: req.query.contentType
  } as GetSignedUrlConfig;

  try {
    const [url] = await bucket.file(uniqueFilename).getSignedUrl(options);

    const readExpirationDate = new Date();
    readExpirationDate.setFullYear(readExpirationDate.getFullYear() + 10);

    const [readUrl] = await bucket.file(uniqueFilename).getSignedUrl({
      action: 'read',
      expires: readExpirationDate
    });

    res.status(200).json({ url, readUrl, filename: uniqueFilename });

    res.status(200).json({ url, uniqueFilename });
  } catch (error) {
    const customError = error as { message: string };
    res.status(500).json({ error: customError.message });
  }
}