import { type GetSignedUrlConfig } from '@google-cloud/storage';
import type { NextApiRequest, NextApiResponse } from 'next';
import { v4 as uuidv4 } from 'uuid';
import { initBucket } from '@/utils/google-cloud-storage/gcs';

const allowedExtensions = [
  'jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'pdf', 
  'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'
];

const allowedMimeTypes = [
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 
  'application/pdf', 
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
];

const generateUniqueFilename = (originalFilename: string | undefined) => {
  if (!originalFilename) {
    return uuidv4();
  }

  const nameParts = originalFilename.split('.');
  const extension = nameParts.pop()?.toLowerCase();
  const baseName = nameParts.join('.');

  const uniqueName = `${baseName}-${uuidv4()}`;
  return extension ? `uploads/${uniqueName}.${extension}` : uniqueName;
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

  const fileName = req.query.fileName as string;
  const contentType = req.query.contentType as string;

  const extension = fileName.split('.').pop()?.toLowerCase();
  if (!extension || !allowedExtensions.includes(extension)) {
    res.status(400).json({ error: `File extension '${extension ?? ''}' is not allowed.` });
    return;
  }

  if (!allowedMimeTypes.includes(contentType)) {
    res.status(400).json({ error: `MIME type '${contentType}' is not allowed.` });
    return;
  }

  const uniqueFilename = generateUniqueFilename(fileName);

  const options = {
    version: 'v4',
    action: 'write',
    expires: Date.now() + 15 * 60 * 1000,
    contentType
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
  } catch (error) {
    const customError = error as { message: string };
    res.status(500).json({ error: customError.message });
  }
}
