/* eslint-disable @typescript-eslint/require-await */
import type { NextApiRequest, NextApiResponse } from 'next';
import { saveEasyWay } from '@/utils/google-cloud-storage/gcs';
import formidable from 'formidable';
import fs from 'fs'

const saveFileToGcsNowEasier = (file: formidable.File) => {
  const data = fs.readFileSync(file.filepath)
  return saveEasyWay(file.originalFilename ?? file.newFilename, data.toString())
}


export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(400).send(`Invalid method: ${req.method ?? ""}`);
    return;
  }

  const form = new formidable.IncomingForm({ multiples: true})
  form.parse(req, (err, fields, files) => {
    if (err || !files?.file) {
      res.status(500).send(err)
    } else {
      if (Array.isArray(files.file)) {
        Promise.all(files.file.map((it) => saveFileToGcsNowEasier(it)))
        .then((url) => {
          const flattenUrl = url.reduce((acc, item) => [...acc, ...item], [] as string[])
          res.status(201).send({url: flattenUrl})
        })
        .catch((err) => {
          res.status(500).send(err)
        })
      }else{
        saveFileToGcsNowEasier(files.file)
        .then((url) => res.status(201).send({url}))
        .catch((err) => {
          res.status(500).send(err)
        })
      }
      
    }    
  })

}

export const config = {
  api: {
    bodyParser: false
  }
}