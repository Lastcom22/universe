import crypto from 'crypto';

export const decodeToken = (token: string) => {
  const decoded = Buffer.from(token, 'base64').toString('utf8');
  const [payload, signature] = decoded.split('$');

  if (!payload || !signature) {
    throw new Error('Invalid token');
  }

  return { payload, signature };
};

export const verifyTokenHmac = (data: { payload: string, signature: string }, secret: string): boolean => {
  const { payload, signature } = data;

  const { expiration } = formatPayloadBpd(payload);

  const currentTimestamp = Math.floor(Date.now() / 1000);
  const expirationTimestamp = Math.floor(expiration.getTime() / 1000);

  if (expirationTimestamp && currentTimestamp > expirationTimestamp) {
    throw new Error('Token has expired');
  }

  const hmac = crypto.createHmac('sha512', secret);
  hmac.update(payload);
  const expectedSignature = hmac.digest('hex');

  return signature === expectedSignature;
};

export const formatPayloadBpd = (payload: string) => {
  const [email, sapId, firstName, lastName, expiration] = payload.split('|');

  return {
    email,
    sapId,
    firstName,
    lastName,
    expiration: new Date(Number(expiration) * 1000),
  };
};


