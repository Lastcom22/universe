import { type Bucket, Storage } from '@google-cloud/storage';
import { env } from '@/env.mjs';

const initBucket = () => {
  let alreadyInit = false;
  let bucket: Bucket | null = null;
  return () => {
    if (!alreadyInit) {
      const storage = new Storage(
        env.GS_CREDS_FROM_FILE === "true" // this is junky buuuuuut, the env.mjs doesnt allow us to set this variable to boolean -_(' ')_-
          ? {
              keyFilename: env.GCS_CREDENTIALS
            }
          : {
              projectId: env.GS_CREDS_PROJECT_ID,
              credentials: {
                type: env.GS_CREDS_TYPE,
                private_key: env.GS_CREDS_PRIVATE_KEY,
                client_email: env.GS_CREDS_CLIENT_EMAIL,
                client_id: env.GS_CREDS_CLIENT_ID
              },

            }
      );

      bucket = storage.bucket(env.GCS_BUCKET_NAME);
      alreadyInit = true;
    }
    return bucket;
  };
};
// create the getBucket singleton
const getBucket = initBucket()

export const getBucketFiles = () => {
  const bucket = getBucket();
  if (!bucket) {
    throw new Error('No bucket configured');
  }
  return bucket.getFiles();
};

export const saveFile = (filename: string, data: string) => {
  const bucket = getBucket();
  if (!bucket) {
    throw new Error('No bucket configured');
  }
  return bucket
    .file(filename)
    .save(data)
    .then(() => {
      const expirationDate = new Date();
      expirationDate.setFullYear(expirationDate.getFullYear() + 1);
      return bucket.file(filename).getSignedUrl({
        action: 'read',
        expires: expirationDate
      });
    });
};

export const createWriteStream = (filename: string, contentType?: string) => {
  const bucket = getBucket();
  if (!bucket) {
    throw new Error('No bucket configured');
  }

  const ref = bucket.file(filename);

  const stream = ref.createWriteStream({
    gzip: true,
    contentType: contentType
  });

  return stream;
};
