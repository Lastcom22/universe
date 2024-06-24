import { pbkdf2Sync, randomBytes } from 'crypto';

export function hashPassword(password: string, salt: string): string {
  const iterations = 2000; 
  const keylen = 32;

  const hash = pbkdf2Sync(password, salt, iterations, keylen, 'sha512').toString('hex');
  return hash;
}

export function generateSalt(): string {
  return randomBytes(16).toString('hex');
}

export function comparePasswords(candidatePassword: string, hashedPassword: string, salt: string): boolean {

  console.log(candidatePassword);
  
  const hashedCandidatePassword = hashPassword(candidatePassword, salt);
  console.log(hashedCandidatePassword);
  console.log(hashedPassword);
  return hashedCandidatePassword === hashedPassword;
}
