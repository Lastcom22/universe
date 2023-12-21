import type { User } from "@prisma/client";

const getUniqueUsers = (users: User[]): User[] => {
  const userIdSet = new Set<string>(); // Set para almacenar userIds únicos
  const uniqueUsers: User[] = [];

  users.forEach((user) => {
    if (!userIdSet.has(user.id)) {
      userIdSet.add(user.id); // Agregar userId al conjunto
      uniqueUsers.push(user); // Agregar usuario único al array
    }
  });

  return uniqueUsers; // Lista de usuarios únicos basados en su userId
};

export default getUniqueUsers;
