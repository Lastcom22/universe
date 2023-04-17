import { type Bucket, Storage } from "@google-cloud/storage";
import { env } from "@/env.mjs";


const initBucket = () => {
    let alreadyInit = false
    let bucket : Bucket | null = null 
    return () => {
        if (!alreadyInit) {
            const storage = new Storage({
                keyFilename: env.GCS_CREDENTIALS,
            });
            
            bucket = storage.bucket(env.GCS_BUCKET_NAME);
            alreadyInit = true
        }
        return bucket
    }
}

export const getBucketFiles = () => {
    const bucket = initBucket()()
    if (!bucket) {
        throw new Error("No bucket configured")
    }
    return bucket.getFiles()
}

export const saveEasyWay = (filename: string, data: string) => {
    const bucket = initBucket()()
    if (!bucket) {
        throw new Error("No bucket configured")
    }
    return bucket.file(filename).save(data).then(() => {
        const expirationDate = new Date()
        expirationDate.setFullYear(expirationDate.getFullYear() + 1)
        return bucket.file(filename).getSignedUrl({
            action: 'read',
            expires: expirationDate
        })
    })
}

export const createWriteStream = (filename: string, contentType?: string) => {
    const bucket = initBucket()()
    if (!bucket) {
        throw new Error("No bucket configured")
    }

    const ref = bucket.file(filename);

    const stream = ref.createWriteStream({
        gzip: true,
        contentType: contentType,
    });

    return stream;
};