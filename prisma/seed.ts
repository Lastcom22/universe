/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-misused-promises */
import { PrismaClient } from '@prisma/client';
import users from './seeds/data/user.json';

const prisma = new PrismaClient();

async function main() {
  // Leer datos desde un archivo JSON exportado

  // Transformar los usuarios para el formato de createMany
  const userData = users.map((user) => ({
    email: user.email,
    confirmed: user.confirmed_at ? true : false,
    emailVerified: new Date(user.confirmed_at),
    id: user.id.toString(),
    name: user.login,
    password: user.encrypted_password,
    passwordUpdatedAt: new Date(user.password_updated_at),
    salt: user.password_salt,
    createdAt: new Date(user.created_at),
    updatedAt: new Date(user.updated_at),
    isSSO: user.email.includes('rtve') ? true : false,
    totalKarma: user.karma_count,
    roleId: 'clwsd75dd000tvep0w94z0yho'

}));

  // Crear los usuarios en la base de datos
  await prisma.user.createMany({
    data: userData,
    skipDuplicates: true,
  });

  // Transformar los detalles para el formato de createMany
  const userDetailsData = users.map((user) => ({
    userId: user.id.toString(),
    firstName: user.first_name,
    firstLastName: user.last_name,
    language: 'ES',
    web: user.web,
    bio: user.bio,
  }));

  // Crear los detalles en la base de datos
  await prisma.userDetails.createMany({
    data: userDetailsData,
    skipDuplicates: true,
  });


  console.log('Data migration completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
