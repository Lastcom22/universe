/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { v4 as uuidv4 } from 'uuid';

export const generateUniqueToken = (): string => {
  const token = uuidv4();
  if (token === null) {
    // Manejar el caso de que uuidv4 devuelva null
    throw new Error('Error generando token único');
  }
  return token;
};
