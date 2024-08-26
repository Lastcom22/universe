import fs from 'fs';
import crypto from 'crypto';
import { env } from '@/env.mjs';

export const decodeTokenWithCerts = (token: string): { error: string; data: string } => {
  let privateKey: string;
  try {
    privateKey = fs.readFileSync(`src/config/certs/${env.NEXT_PUBLIC_CONFIG_CLIENT}/rtve-private.pem`, 'utf-8');
  } catch (error) {
    console.error('Error reading private key:', error);
    return { error: 'privateKeyReadError', data: '' };
  }

  const key = crypto.createPrivateKey(privateKey);

  try {
    const decodedToken = decodeURIComponent(token);
    const encryptedBuffer = Buffer.from(decodedToken, 'base64');
    const decryptedBuffer = crypto.privateDecrypt(
      {
        key: key,
        padding: crypto.constants.ENGINE_METHOD_RSA,
        oaepHash: 'sha256'
      },
      encryptedBuffer
    );

    return { data: decryptedBuffer.toString('ascii'), error: '' };
  } catch (error) {
    console.error('Error decrypting token:', error);
    return { data: '', error: 'decryptionError' };
  }
};

export const verifyTokenRtve = (data: string) => {
  const { expiration } = formatPayloadRtve(data);

  if (!expiration) throw new Error('error');

  const currentTimestamp = Math.floor(Date.now() / 1000);
  const expirationTimestamp = Math.floor(expiration.getTime() / 1000);

  if (expirationTimestamp && currentTimestamp > expirationTimestamp) {
    throw new Error('expired');
  }

  return true;
};

export const formatPayloadRtve = (payload: string) => {
  const [email, sap_id, first_name, last_name, location, timestamp] = payload.split('|');

  return {
    email,
    sap_id,
    first_name,
    last_name,
    location,
    expiration: timestamp ? new Date(timestamp) : undefined
  };
};
