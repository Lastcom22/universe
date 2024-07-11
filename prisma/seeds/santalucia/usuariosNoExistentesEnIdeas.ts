/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */

import { PrismaClient } from '@prisma/client';
import ideas from '../data/santalucia/ideasBorradas.json';
import users from '../data/santalucia/users.json';

const prisma = new PrismaClient();

async function main() {
  // Obtener todos los user_id de las ideas
  const ideaUserIds = ideas.map((idea) => idea.user_id);

  // Obtener todos los user_id de los usuarios
  const userIds = users.map((user) => user.id);

  // Filtrar los user_id de las ideas que no están en los usuarios
  const missingUserIds = ideaUserIds.filter((userId) => !userIds.includes(userId));

  // Eliminar duplicados usando Set
  const uniqueMissingUserIds = Array.from(new Set(missingUserIds));

  // Imprimir los user_id que faltan
  console.log('User IDs de ideas que no están en los usuarios:', uniqueMissingUserIds);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
