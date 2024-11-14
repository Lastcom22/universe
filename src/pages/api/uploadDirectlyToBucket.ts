import type { NextApiRequest, NextApiResponse } from 'next';
import formidable from 'formidable';
import parseForm from '@/utils/upload/parsing';
import { saveFile } from '@/utils/google-cloud-storage/gcs';
import fs from 'fs'

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  const form = formidable({ multiples: false });

  try {
    const { fields, files } = await parseForm(form, req);

    const file = files.file as formidable.File;
    const fileName = fields.fileName as string;
    const contentType = fields.contentType as string;

    const fileBuffer = await fs.promises.readFile(file.filepath);

    const [readUrl] = await saveFile(`uploads/${Date.now()}-${fileName}`, fileBuffer, contentType);
    
    res.status(200).json({ readUrl });
  } catch (error) {
    console.error('Error processing form:', error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
}
