/* eslint-disable @typescript-eslint/require-await */
import type { NextApiRequest, NextApiResponse } from 'next';
import { saveFile } from '@/utils/google-cloud-storage/gcs';
import formidable from 'formidable';
import fs from 'fs';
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

const saveFileToGcs = (file: formidable.File) => {
  const data = fs.readFileSync(file.filepath);
  const uniqueFilename = generateUniqueFilename(file.originalFilename ?? file.newFilename);
  return saveFile(uniqueFilename, data, file.mimetype);
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(400).send(`Invalid method: ${req.method ?? ''}`);
    return;
  }

  const form = new formidable.IncomingForm({ multiples: true });

  form.parse(req, (err, fields, files) => {
    if (err || !files?.file) {
      res.status(500).send(err);
    } else {
      if (Array.isArray(files.file)) {
        Promise.all(files.file.map((file) => saveFileToGcs(file)))
          .then((urls) => {
            res.status(201).send({ urls });
          })
          .catch((err) => {
            res.status(500).send(err);
          });
      } else {
        saveFileToGcs(files.file)
          .then((url) => res.status(201).send({ url }))
          .catch((err) => {
            res.status(500).send(err);
          });
      }
    }
  });
}

export const config = {
  api: {
    bodyParser: false,
  },
};