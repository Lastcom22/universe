import type { NextApiRequest, NextApiResponse } from 'next';
import { uploadToGCS } from '@/utils/google-cloud-storage/upload';
import { createWriteStream, saveEasyWay } from '@/utils/google-cloud-storage/gcs';
import parseForm from '@/utils/upload/parsing'
import formidable from 'formidable';
import fs from 'fs'


const saveFile = async (file: formidable.File) => {
  const data = fs.readFileSync(file.filepath)
  fs.writeFileSync(`./public/uploads/${file.originalFilename}`, data)
  await fs.unlinkSync(file.filepath)
  return;
}

const saveFileToGcs = (file: formidable.File) => {
  return new Promise((res, rej) => {
      fs.createReadStream(file.filepath)
        .pipe(createWriteStream(file.newFilename, file.mimetype ?? "")) 
        .on("finish", () => {
          res(null)
        }).on("error", (err) => {
          rej(err)
        })        
    })
}
const saveFileToGcsNowEasier = (file: formidable.File) => {
  const data = fs.readFileSync(file.filepath)
  return saveEasyWay(file.originalFilename ?? file.newFilename, data.toString())
}


export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(400).send(`Invalid method: ${req.method}`);
    return;
  }

  const form = new formidable.IncomingForm()
  return form.parse(req, async (err, fields, files) => {
    if (err || !files?.file) {
      res.status(500).send(err)
    } else {
      if (Array.isArray(files.file)) {
        await Promise.all(files.file.map((it) => saveFileToGcsNowEasier(it)))
        .then((url) => res.status(201).send({url}))
        .catch((err) => {
          res.status(500).send(err)
        })
      }else{
        await saveFileToGcsNowEasier(files.file)
        .then((url) => res.status(201).send({url}))
        .catch((err) => {
          res.status(500).send(err)
        })
      }
      
    }    
  })

  
  //uploadToGCS(req, res);
}

export const config = {
  api: {
    bodyParser: false
  }
}