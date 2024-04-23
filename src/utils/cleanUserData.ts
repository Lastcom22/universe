import type { UserDetails, User, Contest, Role, Idea, Category } from '@prisma/client';

type user = {
  user: User & { details: UserDetails | null; contests: Contest[]; role: Role | null; ideas: Idea[]; categories: Category[] };
};

// utils.js
const cleanUserData = (user: user['user']) => {
  // Verifica que el objeto 'user' no sea nulo o indefinido
  if (!user) {
    return null; // Devuelve null si 'user' es indefinido
  }

  // Elimina o establece campos a null para eliminar información sensible
  const cleanedUser: user['user'] = {
    ...user, // Propaga todas las propiedades del usuario original
    name: null, // Oculta el nombre
    email: null // Oculta el email
  };

  // Verifica y oculta campos en 'details' si existen
  if (cleanedUser.details) {
    cleanedUser.details.firstName = null;
    cleanedUser.details.secondLastName = null;
    cleanedUser.details.firstLastName = null;
  }

  cleanedUser.contests = user.contests ?? []; // Asegura que el array está presente
  cleanedUser.role = user.role ?? null; // Asegura que 'role' está presente
  cleanedUser.ideas = user.ideas ?? []; // Asegura que 'ideas' está presente
  cleanedUser.categories = user.categories ?? []; // Asegura que 'categories' está presente

  return cleanedUser; // Devuelve el usuario modificado
};

export default cleanUserData;
