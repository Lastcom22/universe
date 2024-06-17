/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
export function nullifyPassword<T extends { password?: any; salt?: any }>(data: T): T {
    return { ...data, password: null, salt: null };
  }
