export function getUsernameFromEmail(email?: string): string | null | undefined {
  if (email && email.includes('@')) {
    return email.split('@')[0];
  }
  return null;
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^\S+@\S+\.\S+$/;
  return emailRegex.test(email);
}
