import { pbkdf2Sync, randomBytes } from 'crypto';

export function hashPassword(password: string, salt: string): string {
  const iterations = 100000; 
  const keylen = 64;

  const hash = pbkdf2Sync(password, salt, iterations, keylen, 'sha512').toString('hex');
  return hash;
}

export function generateSalt(): string {
  return randomBytes(16).toString('hex');
}

export function comparePasswords(candidatePassword: string, hashedPassword: string, salt: string): boolean {
  const hashedCandidatePassword = hashPassword(candidatePassword, salt);
  return hashedCandidatePassword === hashedPassword;
}
